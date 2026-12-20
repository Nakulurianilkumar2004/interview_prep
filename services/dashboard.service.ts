import { cache } from "react";
import { and, asc, count, desc, eq, gt, gte, isNotNull, ne, sql, inArray } from "drizzle-orm";
import { FREE_DSA_SLUGS } from "@/lib/billing/limits";
import { db } from "@/lib/db";
import { atsScans, dsaProblems, dsaProgress, interviewSessions, resumeDocuments } from "@/lib/db/schema";
import { getEntitlements } from "@/lib/billing/entitlements";
import { getDsaStats, listDueRevisions } from "@/services/dsa.service";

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

const queryProblems = () =>
  db
    .select({ slug: dsaProblems.slug, title: dsaProblems.title, pattern: dsaProblems.pattern })
    .from(dsaProblems)
    .where(isNotNull(dsaProblems.description))
    .orderBy(asc(dsaProblems.orderIndex));

// The sheet is the same for everyone and rarely changes, so each server
// instance keeps it for a few minutes.
const PROBLEMS_TTL_MS = 5 * 60 * 1000;
let problemsCache: { at: number; rows: Awaited<ReturnType<typeof queryProblems>> } | null = null;

/** Problem names for the header search. */
export async function listSearchableProblems() {
  if (problemsCache && Date.now() - problemsCache.at < PROBLEMS_TTL_MS) return problemsCache.rows;
  const rows = await queryProblems();
  problemsCache = { at: Date.now(), rows };
  return rows;
}

/** DSA stats, shared by the header and the overview within one request. */
export const getRequestDsaStats = cache(getDsaStats);

/** The newest AI score (null before the first AI scan) and how many interviews have answers. */
export async function getCareerSnapshot(userId: string) {
  const [[scan], [interviews]] = await Promise.all([
    db
      .select({ report: atsScans.aiReportJson })
      .from(atsScans)
      .where(and(eq(atsScans.userId, userId), isNotNull(atsScans.aiReportJson)))
      .orderBy(desc(atsScans.createdAt))
      .limit(1),
    db
      .select({ total: count() })
      .from(interviewSessions)
      .where(and(eq(interviewSessions.userId, userId), gt(interviewSessions.answered, 0))),
  ]);
  return {
    resumeScore: (scan?.report as { atsScore?: number } | undefined)?.atsScore ?? null,
    interviewCount: interviews?.total ?? 0,
  };
}

/** Daily counts for the last `length` IST days (oldest first), plus how far the AI resume score moved. */
export async function getActivity(userId: string, length: number, now = new Date()) {
  const first = istDay(now) - (length - 1);
  const since = new Date(first * DAY_MS - IST_OFFSET_MS);
  const [solved, scans, interviews] = await Promise.all([
    db
      .select({ at: dsaProgress.solvedAt })
      .from(dsaProgress)
      .where(and(eq(dsaProgress.userId, userId), gte(dsaProgress.solvedAt, since))),
    db
      .select({ at: atsScans.createdAt, report: atsScans.aiReportJson })
      .from(atsScans)
      .where(and(eq(atsScans.userId, userId), gte(atsScans.createdAt, since)))
      .orderBy(asc(atsScans.createdAt)),
    db
      .select({ at: interviewSessions.createdAt })
      .from(interviewSessions)
      .where(and(eq(interviewSessions.userId, userId), gt(interviewSessions.answered, 0), gte(interviewSessions.createdAt, since))),
  ]);
  const perDay = (rows: { at: Date | null }[]) => {
    const days = Array<number>(length).fill(0);
    for (const { at } of rows) {
      const i = at ? istDay(at) - first : -1;
      if (i >= 0 && i < length) days[i]++;
    }
    return days;
  };
  const scores = scans.flatMap((r) => (r.report as { atsScore?: number } | null)?.atsScore ?? []);
  return {
    solved: perDay(solved),
    scans: perDay(scans),
    interviews: perDay(interviews),
    scoreChange: scores.length > 1 ? scores[scores.length - 1] - scores[0] : null,
  };
}

// The header and the overview need the same rows; cache() reads each once per request.
export const getRequestEntitlements = cache(getEntitlements);
export const getRequestDueRevisions = cache(listDueRevisions);
export const getRequestProblems = cache(listSearchableProblems);
