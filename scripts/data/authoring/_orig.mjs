// Shared helpers for batch-0 (the original 79 problems, re-authored with a
// reference solution + independent brute force so every expected output is
// machine-verified instead of hand-written).
//
// Statements come from judge-problems.json, so the text students already see
// does not change; only the tests are regenerated.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const ORIGINAL = JSON.parse(readFileSync(join(here, "..", "judge-problems.json"), "utf8"));
const HEAD =
  "// Read stdin, compute the answer, print it with console.log\n" +
  'const input = require("fs").readFileSync(0, "utf8").split("\n");\n\n';

export const r = String.raw;

// Prelude shared by every solve/brute body (they are re-created from source in
// an empty sandbox, so each must carry its own helpers).
const PRELUDE = r`const L=input.split("\n");const N=(s)=>{s=(s||"").trim();return s===""?[]:s.split(/\s+/).map(Number)};`;
const def = (body) => new Function("input", PRELUDE + body);

// Seeded generator so the test data is reproducible.
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}
export const ri = (g, lo, hi) => lo + Math.floor(g() * (hi - lo + 1));
export const arr = (seed, n, lo, hi) => {
  const g = rng(seed);
  return Array.from({ length: n }, () => ri(g, lo, hi)).join(" ");
};
export const distinct = (seed, n, lo, hi) => {
  const g = rng(seed);
  const s = new Set();
  while (s.size < n) s.add(ri(g, lo, hi));
  return [...s];
};
export const word = (seed, n, alpha = "abc") => {
  const g = rng(seed);
  return Array.from({ length: n }, () => alpha[ri(g, 0, alpha.length - 1)]).join("");
};
// n nodes, e distinct edges, no self-loops.
export function graph(seed, n, e) {
  const g = rng(seed);
  const seen = new Set();
  const out = [];
  while (out.length < e) {
    const u = ri(g, 0, n - 1), v = ri(g, 0, n - 1);
    const k = Math.min(u, v) + "-" + Math.max(u, v);
    if (u === v || seen.has(k)) continue;
    seen.add(k);
    out.push(u + " " + v);
  }
  return [n + " " + e, ...out].join("\n");
}
export const grid = (seed, R, C, f) => {
  const g = rng(seed);
  return [R + " " + C, ...Array.from({ length: R }, () => Array.from({ length: C }, () => f(g)).join(" "))].join("\n");
};

/**
 * One problem: keeps the original statement and the original 3 test inputs
 * (so students see the same examples), and appends `extra` inputs. Expected
 * outputs are produced by `solve` and must agree with `brute`.
 */
export function P(slug, solveBody, bruteBody, extra, { replace = {} } = {}) {
  const o = ORIGINAL.find((p) => p.slug === slug);
  if (!o) throw new Error("unknown original problem " + slug);
  const base = o.testCases.map((t, i) => (replace[i] !== undefined ? replace[i] : t.input));
  return {
    slug,
    description: o.description.length >= 60 ? o.description : o.description + " Read the input from standard input and print the answer to standard output.",
    inputFormat: o.inputFormat,
    outputFormat: o.outputFormat,
    constraints: o.constraints,
    hint: o.starterCode.startsWith(HEAD) ? o.starterCode.slice(HEAD.length).trim() : null,
    solve: def(solveBody),
    brute: def(bruteBody),
    inputs: [...new Set([...base, ...extra])],
  };
}
