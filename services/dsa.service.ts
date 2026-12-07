import { and, asc, eq, isNotNull, lte, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { dsaProblems, dsaProgress, dsaBadges, dsaSubmissions } from "@/lib/db/schema";
import { computeStreaks } from "@/lib/dsa/streaks";
import type { DsaBadgeType } from "@/components/dsa/badge-info";
import type { UpdateProgressInput } from "@/validators/dsa";

const DAY_MS = 24 * 60 * 60 * 1000;
const REVISION_DAYS = { D3: 3, D7: 7, D15: 15 } as const;

export async function listSheet(userId: string) {
  const rows = await db
    .select({
      problem: dsaProblems,
      progress: dsaProgress,
      // Solvable in-platform = has a statement and at least one test case.
      solvable: sql<boolean>`(${dsaProblems.description} is not null and exists (select 1 from dsa_test_cases t where t.problem_id = ${dsaProblems.id}))`,
      // The student has passed every test at least once (an ACCEPTED submission).
      hasAccepted: sql<boolean>`exists (select 1 from dsa_submissions s where s.problem_id = ${dsaProblems.id} and s.user_id = ${userId} and s.status = 'ACCEPTED')`,
    })
    .from(dsaProblems)
    .leftJoin(
      dsaProgress,
      and(eq(dsaProgress.problemId, dsaProblems.id), eq(dsaProgress.userId, userId)),
    )
    .orderBy(asc(dsaProblems.orderIndex));

  return rows.map(({ problem, progress, solvable, hasAccepted }) => ({
    id: problem.id,
    slug: problem.slug,
    solvable: Boolean(solvable),
    hasAccepted: Boolean(hasAccepted),
    title: problem.title,
    pattern: problem.pattern,
    difficulty: problem.difficulty,
    companies: problem.companies,
    status: progress?.status ?? ("NOT_STARTED" as const),
    notes: progress?.notes ?? "",
    revisionInterval: progress?.revisionInterval ?? null,
    revisitAt: progress?.revisitAt?.toISOString() ?? null,
  }));
}

/** True when the user has passed every test of this problem at least once. */
async function hasAcceptedSubmission(userId: string, problemId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: dsaSubmissions.id })
    .from(dsaSubmissions)
    .where(
      and(
        eq(dsaSubmissions.userId, userId),
        eq(dsaSubmissions.problemId, problemId),
        eq(dsaSubmissions.status, "ACCEPTED"),
      ),
    )
    .limit(1);
  return Boolean(row);
}

export type UpdateProgressResult =
  | { progress: typeof dsaProgress.$inferSelect; newBadges: DsaBadgeType[] }
  | { blocked: "NOT_PASSED" }
  | null;

export async function updateProgress(userId: string, input: UpdateProgressInput): Promise<UpdateProgressResult> {
  const [problem] = await db
    .select({ id: dsaProblems.id })
    .from(dsaProblems)
    .where(eq(dsaProblems.id, input.problemId))
    .limit(1);
  if (!problem) return null;

  const [existing] = await db
    .select()
    .from(dsaProgress)
    .where(and(eq(dsaProgress.userId, userId), eq(dsaProgress.problemId, input.problemId)))
    .limit(1);

  // "Solved" and "Revision" both count towards stats, streaks and badges, so
  // they must be earned: the problem has to have passed every test. Problems
  // already marked before this rule keep their status.
  if (input.status === "SOLVED" || input.status === "REVISION") {
    const alreadyCounted = existing?.status === "SOLVED" || existing?.status === "REVISION";
    if (!alreadyCounted && !(await hasAcceptedSubmission(userId, input.problemId))) {
      return { blocked: "NOT_PASSED" };
    }
  }

  const now = new Date();
  const patch: Partial<typeof dsaProgress.$inferInsert> = {};

  if (input.notes !== undefined) patch.notes = input.notes;

  if (input.status === "SOLVED") {
    patch.status = "SOLVED";
    patch.revisionInterval = null;
    patch.revisitAt = null;
    // solvedAt is the streak/activity timestamp — refreshed on each (re)solve.
    patch.solvedAt = now;
  } else if (input.status === "NOT_STARTED") {
    patch.status = "NOT_STARTED";
    patch.revisionInterval = null;
    patch.revisitAt = null;
    patch.solvedAt = null;
  } else if (input.status === "REVISION") {
    // Spaced repetition: the user picks 3d / 7d / 15d, and the problem
    // resurfaces in the "due for revision" queue once that date passes.
    const interval = input.revisionInterval ?? "D3";
    patch.status = "REVISION";
    patch.revisionInterval = interval;
    patch.revisitAt = new Date(now.getTime() + REVISION_DAYS[interval] * DAY_MS);
    patch.solvedAt = existing?.solvedAt ?? now;
  }

  const [row] = await db
    .insert(dsaProgress)
    .values({ userId, problemId: input.problemId, ...patch })
    .onConflictDoUpdate({ target: [dsaProgress.userId, dsaProgress.problemId], set: patch })
    .returning();

  const newBadges = input.status === "SOLVED" || input.status === "REVISION"
    ? await awardBadges(userId)
    : [];
  return { progress: row, newBadges };
}

// ─────────────────────────────────────────────────────────────────────────
// Streaks + badges
// ─────────────────────────────────────────────────────────────────────────

export async function getDsaStats(userId: string) {
  const rows = await db
    .select({
      status: dsaProgress.status,
      solvedAt: dsaProgress.solvedAt,
      difficulty: dsaProblems.difficulty,
      pattern: dsaProblems.pattern,
    })
    .from(dsaProgress)
    .innerJoin(dsaProblems, eq(dsaProblems.id, dsaProgress.problemId))
    .where(eq(dsaProgress.userId, userId));

  // REVISION problems were solved before — they still count as solved.
  const solved = rows.filter((r) => r.status === "SOLVED" || r.status === "REVISION");
  // solvedAt only remembers the LATEST solve of each problem, so re-solving an
  // old problem would erase its earlier day from the streak. Accepted
  // submissions keep the full history, so both feed the streak.
  const accepted = await db
    .select({ at: dsaSubmissions.createdAt })
    .from(dsaSubmissions)
    .where(and(eq(dsaSubmissions.userId, userId), eq(dsaSubmissions.status, "ACCEPTED")));
  const activity = [
    ...solved.map((r) => r.solvedAt).filter((d): d is Date => d !== null),
    ...accepted.map((a) => a.at),
  ];
  const { currentStreak, longestStreak } = computeStreaks(activity);

  return {
    solvedCount: solved.length,
    byDifficulty: {
      EASY: solved.filter((r) => r.difficulty === "EASY").length,
      MEDIUM: solved.filter((r) => r.difficulty === "MEDIUM").length,
      HARD: solved.filter((r) => r.difficulty === "HARD").length,
    },
    currentStreak,
    longestStreak,
    solvedByPattern: solved.reduce<Record<string, number>>((acc, r) => {
      acc[r.pattern] = (acc[r.pattern] ?? 0) + 1;
      return acc;
    }, {}),
  };
}

export async function listDueRevisions(userId: string) {
  return db
    .select({
      id: dsaProblems.id,
      title: dsaProblems.title,
      pattern: dsaProblems.pattern,
      slug: dsaProblems.slug,
      revisitAt: dsaProgress.revisitAt,
    })
    .from(dsaProgress)
    .innerJoin(dsaProblems, eq(dsaProblems.id, dsaProgress.problemId))
    .where(
      and(
        eq(dsaProgress.userId, userId),
        eq(dsaProgress.status, "REVISION"),
        isNotNull(dsaProgress.revisitAt),
        lte(dsaProgress.revisitAt, new Date()),
      ),
    )
    .orderBy(asc(dsaProgress.revisitAt));
}

async function awardBadges(userId: string): Promise<DsaBadgeType[]> {
  const stats = await getDsaStats(userId);
  const totals = await db
    .select({ pattern: dsaProblems.pattern, id: dsaProblems.id })
    .from(dsaProblems);
  const totalByPattern = totals.reduce<Record<string, number>>((acc, p) => {
    acc[p.pattern] = (acc[p.pattern] ?? 0) + 1;
    return acc;
  }, {});

  const earned: { badgeType: DsaBadgeType; topic: string }[] = [];
  if (stats.solvedCount >= 1) earned.push({ badgeType: "FIRST_SOLVE", topic: "" });
  if (stats.byDifficulty.EASY >= 10) earned.push({ badgeType: "EASY_10", topic: "" });
  if (stats.byDifficulty.MEDIUM >= 10) earned.push({ badgeType: "MEDIUM_10", topic: "" });
  if (stats.byDifficulty.HARD >= 10) earned.push({ badgeType: "HARD_10", topic: "" });
  for (const [pattern, total] of Object.entries(totalByPattern)) {
    if ((stats.solvedByPattern[pattern] ?? 0) >= total) {
      earned.push({ badgeType: "TOPIC_MASTER", topic: pattern });
    }
  }
  for (const [days, badgeType] of [
    [3, "STREAK_3"],
    [7, "STREAK_7"],
    [30, "STREAK_30"],
  ] as const) {
    if (stats.longestStreak >= days) earned.push({ badgeType, topic: "" });
  }

  if (earned.length === 0) return [];
  const inserted = await db
    .insert(dsaBadges)
    .values(earned.map((e) => ({ userId, ...e })))
    .onConflictDoNothing()
    .returning({ badgeType: dsaBadges.badgeType });
  return inserted.map((i) => i.badgeType);
}

export async function listUserBadges(userId: string) {
  return db
    .select({ badgeType: dsaBadges.badgeType, topic: dsaBadges.topic, awardedAt: dsaBadges.awardedAt })
    .from(dsaBadges)
    .where(eq(dsaBadges.userId, userId))
    .orderBy(asc(dsaBadges.awardedAt));
}
