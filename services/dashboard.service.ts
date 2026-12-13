import { and, asc, eq, gt, gte, isNotNull, ne, sql, inArray } from "drizzle-orm";
import { FREE_DSA_SLUGS } from "@/lib/billing/limits";
import { db } from "@/lib/db";
import { atsScans, dsaProblems, dsaProgress, interviewSessions, resumeDocuments } from "@/lib/db/schema";

const DAY_MS = 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const istDay = (date: Date) => Math.floor((date.getTime() + IST_OFFSET_MS) / DAY_MS);

export type WeekDay = { label: string; active: boolean; today: boolean };

/** Monday to Sunday of the current IST week, marking days with a solved problem. */
export async function getDsaWeek(userId: string, now = new Date()): Promise<WeekDay[]> {
  const today = istDay(now);
  const weekday = new Date(now.getTime() + IST_OFFSET_MS).getUTCDay(); // 0 = Sunday
  const monday = today - ((weekday + 6) % 7);

  const rows = await db
    .select({ solvedAt: dsaProgress.solvedAt })
    .from(dsaProgress)
    .where(and(eq(dsaProgress.userId, userId), gte(dsaProgress.solvedAt, new Date(monday * DAY_MS - IST_OFFSET_MS))));

  const solved = new Set(rows.flatMap((r) => (r.solvedAt ? [istDay(r.solvedAt)] : [])));
  return ["M", "T", "W", "T", "F", "S", "S"].map((label, i) => ({
    label,
    active: solved.has(monday + i),
    today: monday + i === today,
  }));
}

/** The first solvable problem the student has not solved yet. */
export async function getNextProblemSlug(userId: string, pro: boolean): Promise<string | null> {
  const [row] = await db
    .select({ slug: dsaProblems.slug })
    .from(dsaProblems)
    .leftJoin(dsaProgress, and(eq(dsaProgress.problemId, dsaProblems.id), eq(dsaProgress.userId, userId)))
    .where(
      and(
        isNotNull(dsaProblems.description),
        // Never send a free student to a locked problem.
        pro ? undefined : inArray(dsaProblems.slug, [...FREE_DSA_SLUGS]),
        sql`exists (select 1 from dsa_test_cases t where t.problem_id = ${dsaProblems.id})`,
        sql`(${dsaProgress.status} is null or ${ne(dsaProgress.status, "SOLVED")} and ${ne(dsaProgress.status, "REVISION")})`,
      ),
    )
    .orderBy(asc(dsaProblems.orderIndex))
    .limit(1);
  return row?.slug ?? null;
}

/** Which of the first-time steps the student has actually done. */
export async function getStartedSteps(userId: string) {
  const [scan, resume, interview] = await Promise.all([
    db.select({ id: atsScans.id }).from(atsScans).where(eq(atsScans.userId, userId)).limit(1),
    db.select({ id: resumeDocuments.id }).from(resumeDocuments).where(eq(resumeDocuments.userId, userId)).limit(1),
    db
      .select({ id: interviewSessions.id })
      .from(interviewSessions)
      .where(and(eq(interviewSessions.userId, userId), gt(interviewSessions.answered, 0)))
      .limit(1),
  ]);
  return { scanned: scan.length > 0, builtResume: resume.length > 0, interviewed: interview.length > 0 };
}

/** Problem names for the header search. */
export async function listSearchableProblems() {
  return db
    .select({ slug: dsaProblems.slug, title: dsaProblems.title, pattern: dsaProblems.pattern })
    .from(dsaProblems)
    .where(isNotNull(dsaProblems.description))
    .orderBy(asc(dsaProblems.orderIndex));
}
