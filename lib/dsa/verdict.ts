// Pure verdict logic for a DSA submission — no database, so it is unit-tested
// directly. The service layer only loads test cases and records the result.
import { clip, outputsMatch } from "@/lib/dsa/grading";

export type SubmissionStatus = "ACCEPTED" | "WRONG_ANSWER" | "RUNTIME_ERROR" | "TIME_LIMIT_EXCEEDED";

export type CaseResult = {
  id: string;
  hidden: boolean;
  passed: boolean;
  // Details are only included for visible cases — a hidden case reveals
  // nothing beyond pass/fail.
  input?: string;
  expected?: string;
  actual?: string;
  error?: string;
};

export type GradableTest = { id: string; input: string; expectedOutput: string; isHidden: boolean };

/** What the student's browser reports for one test case. */
export type ReportedResult = {
  testCaseId: string;
  stdout: string;
  error?: string;
  timedOut?: boolean;
  runtimeMs?: number;
};

export type GradeOutcome =
  | { error: string }
  | {
      status: SubmissionStatus;
      passed: number;
      total: number;
      runtimeMs: number;
      cases: CaseResult[];
    };

export function gradeResults(tests: GradableTest[], results: ReportedResult[]): GradeOutcome {
  const reported = new Map(results.map((r) => [r.testCaseId, r]));
  // A submission must cover every test case — otherwise a client could skip
  // the failing ones and still look accepted.
  if (tests.some((t) => !reported.has(t.id))) {
    return { error: "Results are missing for some test cases. Run the submission again." };
  }

  const graded = tests.map((test) => {
    const r = reported.get(test.id)!;
    const base = { id: test.id, hidden: test.isHidden };
    const visible = test.isHidden ? {} : { input: test.input, expected: test.expectedOutput };

    if (r.timedOut) {
      return { ...base, ...visible, passed: false, error: "Time limit exceeded", status: "TIME_LIMIT_EXCEEDED" as const };
    }
    if (r.error) {
      return {
        ...base,
        ...visible,
        passed: false,
        actual: test.isHidden ? undefined : clip(r.stdout),
        error: test.isHidden ? "Runtime error" : clip(r.error),
        status: "RUNTIME_ERROR" as const,
      };
    }
    return {
      ...base,
      ...visible,
      passed: outputsMatch(r.stdout, test.expectedOutput),
      actual: test.isHidden ? undefined : clip(r.stdout),
      status: "WRONG_ANSWER" as const,
    };
  });

  // The first failing case decides the headline verdict.
  const firstFail = graded.find((c) => !c.passed);
  const runtimeMs = Math.max(0, ...tests.map((t) => reported.get(t.id)!.runtimeMs ?? 0));
  return {
    status: firstFail?.status ?? "ACCEPTED",
    passed: graded.filter((g) => g.passed).length,
    total: graded.length,
    runtimeMs: Math.round(runtimeMs),
    // `status` is internal (it only picks the headline verdict) — don't send it per case.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    cases: graded.map(({ status: _status, ...c }) => c),
  };
}
