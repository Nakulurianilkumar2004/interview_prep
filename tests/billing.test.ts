import { test } from "node:test";
import assert from "node:assert/strict";
import { canDownloadTemplate, canOpenProblem, FREE_DSA_SLUGS, PRO_PASS } from "../lib/billing/limits";
import { PASSES } from "../lib/billing/passes";

test("there is one paid pass: ₹49 for 30 days, 3 scans and 3 interviews", () => {
  assert.equal(PASSES.length, 1);
  assert.deepEqual(
    [PRO_PASS.priceInPaise, PRO_PASS.durationDays, PRO_PASS.scanCredits, PRO_PASS.interviewCredits],
    [4900, 30, 3, 3],
  );
});

test("free students open exactly five DSA problems; Pro opens all", () => {
  assert.equal(new Set(FREE_DSA_SLUGS).size, 5);
  assert.ok(canOpenProblem("two-sum", false));
  assert.ok(!canOpenProblem("group-anagrams", false));
  assert.ok(canOpenProblem("group-anagrams", true));
});

test("a free student keeps the first resume template they download", () => {
  assert.ok(canDownloadTemplate("classic", null, false));
  assert.ok(canDownloadTemplate("classic", "classic", false));
  assert.ok(!canDownloadTemplate("modern", "classic", false));
  assert.ok(canDownloadTemplate("modern", "classic", true));
});
