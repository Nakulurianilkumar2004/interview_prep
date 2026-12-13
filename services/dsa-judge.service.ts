import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { dsaProblems, dsaProgress, dsaSubmissions, dsaTestCases } from "@/lib/db/schema";
import { gradeResults, type CaseResult, type SubmissionStatus } from "@/lib/dsa/verdict";
import type { LanguageId } from "@/lib/dsa/languages";
import { updateProgress } from "@/services/dsa.service";
import { isPro } from "@/lib/billing/entitlements";
import { canOpenProblem } from "@/lib/billing/limits";
import type { SubmitClientResultsInput } from "@/validators/dsa";

export type { CaseResult, SubmissionStatus };

export type Verdict = {
  submissionId: string;
  status: SubmissionStatus;
  passed: number;
  total: number;
  runtimeMs: number | null;
  cases: CaseResult[];
  newBadges: string[];
};

/** A problem is solvable in-platform when it has a statement and test cases. */
const isSolvable = sql`${dsaProblems.description} <> '' and exists (select 1 from dsa_test_cases t where t.problem_id = ${dsaProblems.id})`;

// One query, not two: every round trip to the database adds to the page load.
async function findSolvableProblem(where: ReturnType<typeof eq>) {
  const [problem] = await db.select().from(dsaProblems).where(and(where, isSolvable)).limit(1);
  return problem ?? null;
}

export async function getProblemForSolve(userId: string, slug: string) {
  const problem = await findSolvableProblem(eq(dsaProblems.slug, slug));
  if (!problem) return null;

  const [tests, submissions, [progress]] = await Promise.all([
    db
      .select()
      .from(dsaTestCases)
      .where(eq(dsaTestCases.problemId, problem.id))
      .orderBy(asc(dsaTestCases.isHidden)),
    db
      .select()
      .from(dsaSubmissions)
      .where(and(eq(dsaSubmissions.userId, userId), eq(dsaSubmissions.problemId, problem.id)))
      .orderBy(desc(dsaSubmissions.createdAt))
      .limit(10),
    db
      .select({ status: dsaProgress.status })
      .from(dsaProgress)
      .where(and(eq(dsaProgress.userId, userId), eq(dsaProgress.problemId, problem.id)))
      .limit(1),
  ]);

  return {
    problem,
    examples: tests.filter((t) => !t.isHidden).map((t) => ({ id: t.id, input: t.input, expected: t.expectedOutput })),
    hiddenCount: tests.filter((t) => t.isHidden).length,
    submissions: submissions.map((s) => ({
      id: s.id,
      language: s.language,
      status: s.status,
      passed: s.testCasesPassed,
      total: s.totalTestCases,
      runtimeMs: s.runtimeMs,
      code: s.code,
      createdAt: s.createdAt.toISOString(),
    })),
    solved: progress?.status === "SOLVED" || progress?.status === "REVISION",
  };
}

/** Previous / next solvable problem in sheet order, for the solve page's navigation. */
export async function getNeighbours(slug: string) {
  const rows = await db
    .select({ slug: dsaProblems.slug, title: dsaProblems.title })
    .from(dsaProblems)
    .where(isSolvable)
    .orderBy(asc(dsaProblems.orderIndex));
  const i = rows.findIndex((r) => r.slug === slug);
  return {
    position: i + 1,
    total: rows.length,
    prev: i > 0 ? rows[i - 1] : null,
    next: i >= 0 && i < rows.length - 1 ? rows[i + 1] : null,
  };
}

/** Inputs for every test case (hidden ones too) — for the in-browser runner. Never includes expected outputs. */
export async function getTestInputs(slug: string) {
  const problem = await findSolvableProblem(eq(dsaProblems.slug, slug));
  if (!problem) return null;
  const tests = await db
    .select({ id: dsaTestCases.id, input: dsaTestCases.input, isHidden: dsaTestCases.isHidden })
    .from(dsaTestCases)
    .where(eq(dsaTestCases.problemId, problem.id))
    .orderBy(asc(dsaTestCases.isHidden));
  return { problemId: problem.id, tests };
}

async function record(
  userId: string,
  problemId: string,
  language: LanguageId,
  code: string,
  verdict: Omit<Verdict, "submissionId" | "newBadges">,
): Promise<Verdict> {
  const [row] = await db
    .insert(dsaSubmissions)
    .values({
      userId,
      problemId,
      language,
      code,
      status: verdict.status,
      runtimeMs: verdict.runtimeMs,
      testCasesPassed: verdict.passed,
      totalTestCases: verdict.total,
    })
    .returning({ id: dsaSubmissions.id });

  let newBadges: string[] = [];
  if (verdict.status === "ACCEPTED") {
    const result = await updateProgress(userId, { problemId, status: "SOLVED" });
    newBadges = result && "newBadges" in result ? result.newBadges : [];
  }
  return { ...verdict, submissionId: row.id, newBadges };
}

/** JavaScript / Python: grade the outputs the student's browser produced. */
export async function judgeBrowserResults(
  userId: string,
  input: SubmitClientResultsInput,
): Promise<Verdict | { error: string } | null> {
  const tests = await db
    .select()
    .from(dsaTestCases)
    .where(eq(dsaTestCases.problemId, input.problemId))
    .orderBy(asc(dsaTestCases.isHidden));
  if (tests.length === 0) return null;

  if (!(await isPro(userId))) {
    const [problem] = await db
      .select({ slug: dsaProblems.slug })
      .from(dsaProblems)
      .where(eq(dsaProblems.id, input.problemId))
      .limit(1);
    if (!canOpenProblem(problem?.slug ?? "", false)) return { error: "This problem is on Pro." };
  }

  const outcome = gradeResults(tests, input.results);
  if ("error" in outcome) return outcome;
  return record(userId, input.problemId, input.language, input.code, outcome);
}
