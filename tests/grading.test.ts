import test from "node:test";
import assert from "node:assert/strict";
import { clip, normalizeOutput, outputsMatch } from "../lib/dsa/grading";

test("trailing whitespace and blank lines never decide a verdict", () => {
  assert.ok(outputsMatch("5\n", "5"));
  assert.ok(outputsMatch("5", "5\n\n\n"));
  assert.ok(outputsMatch("1 2 3   \n4 5", "1 2 3\n4 5"));
  assert.ok(outputsMatch("a\r\nb\r\n", "a\nb"));
});

test("anything else must match exactly", () => {
  assert.ok(!outputsMatch("1 2 3", "1  2 3"), "inner spacing matters");
  assert.ok(!outputsMatch("True", "true"), "case matters");
  assert.ok(!outputsMatch("1\n2", "1\n\n2"), "inner blank lines matter");
  assert.ok(!outputsMatch(" 5", "5"), "leading whitespace matters");
  assert.ok(!outputsMatch("", "0"));
});

test("an empty program output only matches an empty expectation", () => {
  assert.ok(outputsMatch("", ""));
  assert.ok(outputsMatch("\n", ""));
  assert.equal(normalizeOutput("x \n\n"), "x");
});

test("clip shortens long text and tolerates null", () => {
  assert.equal(clip("abc", 5), "abc");
  assert.equal(clip("abcdef", 3), "abc…");
  assert.equal(clip(null), "");
});
