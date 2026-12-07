import test from "node:test";
import assert from "node:assert/strict";
import { submitClientResultsSchema, updateProgressSchema } from "../validators/dsa";
import { LANGUAGE_IDS } from "../lib/dsa/languages";

const uuid = "123e4567-e89b-42d3-a456-426614174000";
const result = { testCaseId: uuid, stdout: "3" };

test("only JavaScript and Python are supported", () => {
  assert.deepEqual([...LANGUAGE_IDS], ["javascript", "python"]);
  for (const language of ["javascript", "python"]) {
    assert.ok(submitClientResultsSchema.safeParse({ problemId: uuid, language, code: "x", results: [result] }).success);
  }
  for (const language of ["java", "cpp", "c", "ruby", ""]) {
    assert.ok(!submitClientResultsSchema.safeParse({ problemId: uuid, language, code: "x", results: [result] }).success, language);
  }
});

test("submissions are bounded", () => {
  const base = { problemId: uuid, language: "python" as const };
  assert.ok(!submitClientResultsSchema.safeParse({ ...base, code: "", results: [result] }).success, "empty code");
  assert.ok(!submitClientResultsSchema.safeParse({ ...base, code: "x".repeat(20_001), results: [result] }).success, "huge code");
  assert.ok(!submitClientResultsSchema.safeParse({ ...base, code: "x", results: [] }).success, "no results");
  assert.ok(!submitClientResultsSchema.safeParse({ ...base, code: "x", results: Array(51).fill(result) }).success, "too many results");
  assert.ok(!submitClientResultsSchema.safeParse({ ...base, code: "x", results: [{ ...result, stdout: "x".repeat(100_001) }] }).success, "huge stdout");
});

test("progress updates need a status or notes", () => {
  assert.ok(!updateProgressSchema.safeParse({ problemId: uuid }).success);
  assert.ok(updateProgressSchema.safeParse({ problemId: uuid, status: "SOLVED" }).success);
  assert.ok(updateProgressSchema.safeParse({ problemId: uuid, notes: "hi" }).success);
  assert.ok(!updateProgressSchema.safeParse({ problemId: uuid, status: "DONE" }).success);
  assert.ok(!updateProgressSchema.safeParse({ problemId: uuid, notes: "x".repeat(4001) }).success);
});
