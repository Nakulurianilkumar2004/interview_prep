import test from "node:test";
import assert from "node:assert/strict";
import { gradeResults, type GradableTest, type ReportedResult } from "../lib/dsa/verdict";

const tests: GradableTest[] = [
  { id: "t1", input: "1 2", expectedOutput: "3", isHidden: false },
  { id: "t2", input: "5 5", expectedOutput: "10", isHidden: false },
  { id: "t3", input: "-1 1", expectedOutput: "0", isHidden: true },
];
const ok = (id: string, stdout: string, extra: Partial<ReportedResult> = {}): ReportedResult => ({ testCaseId: id, stdout, ...extra });

test("all correct is ACCEPTED", () => {
  const out = gradeResults(tests, [ok("t1", "3\n"), ok("t2", "10"), ok("t3", "0", { runtimeMs: 12.4 })]);
  assert.ok(!("error" in out));
  if ("error" in out) return;
  assert.equal(out.status, "ACCEPTED");
  assert.equal(out.passed, 3);
  assert.equal(out.total, 3);
  assert.equal(out.runtimeMs, 12);
});

test("a submission that skips a test case is rejected, not accepted", () => {
  const out = gradeResults(tests, [ok("t1", "3"), ok("t2", "10")]);
  assert.ok("error" in out);
});

test("results for unknown test cases are ignored", () => {
  const out = gradeResults(tests, [ok("t1", "3"), ok("t2", "10"), ok("t3", "0"), ok("zzz", "junk")]);
  assert.ok(!("error" in out) && out.status === "ACCEPTED");
});

test("wrong answer on any case fails the submission", () => {
  const out = gradeResults(tests, [ok("t1", "3"), ok("t2", "10"), ok("t3", "1")]);
  assert.ok(!("error" in out));
  if ("error" in out) return;
  assert.equal(out.status, "WRONG_ANSWER");
  assert.equal(out.passed, 2);
});

test("hidden cases reveal nothing but pass/fail", () => {
  const out = gradeResults(tests, [ok("t1", "3"), ok("t2", "10"), ok("t3", "SECRET", { error: "boom: secret" })]);
  assert.ok(!("error" in out));
  if ("error" in out) return;
  const hidden = out.cases.find((c) => c.id === "t3")!;
  assert.equal(hidden.hidden, true);
  assert.equal(hidden.input, undefined);
  assert.equal(hidden.expected, undefined);
  assert.equal(hidden.actual, undefined);
  assert.equal(hidden.error, "Runtime error");
});

test("visible failures include input, expected and actual for debugging", () => {
  const out = gradeResults(tests, [ok("t1", "4"), ok("t2", "10"), ok("t3", "0")]);
  assert.ok(!("error" in out));
  if ("error" in out) return;
  const c = out.cases.find((x) => x.id === "t1")!;
  assert.deepEqual([c.input, c.expected, c.actual, c.passed], ["1 2", "3", "4", false]);
});

test("the first failing case decides the headline verdict", () => {
  const out = gradeResults(tests, [
    ok("t1", "", { timedOut: true }),
    ok("t2", "", { error: "TypeError" }),
    ok("t3", "9"),
  ]);
  assert.ok(!("error" in out));
  if ("error" in out) return;
  assert.equal(out.status, "TIME_LIMIT_EXCEEDED");
  assert.equal(out.passed, 0);
});

test("a runtime error is a failure even if stdout happens to be right", () => {
  const out = gradeResults(tests, [ok("t1", "3", { error: "crashed after printing" }), ok("t2", "10"), ok("t3", "0")]);
  assert.ok(!("error" in out));
  if ("error" in out) return;
  assert.equal(out.status, "RUNTIME_ERROR");
});

test("printing nothing never passes a non-empty expectation", () => {
  const out = gradeResults(tests, tests.map((t) => ok(t.id, "")));
  assert.ok(!("error" in out));
  if ("error" in out) return;
  assert.equal(out.status, "WRONG_ANSWER");
  assert.equal(out.passed, 0);
});
