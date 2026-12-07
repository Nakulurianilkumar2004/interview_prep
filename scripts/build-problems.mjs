// Builds judge problems from authored batch modules and VERIFIES them.
//
//   node scripts/build-problems.mjs            → validate every batch, write scripts/data/judge-problems-extra.json
//   node scripts/build-problems.mjs --batch 3  → validate one batch only (no output file)
//
// Each scripts/data/authoring/batch-N.mjs default-exports an array of:
//   { slug, description, inputFormat, outputFormat, constraints, hint?,
//     solve(input) -> string,   // efficient reference solution
//     brute(input) -> string,   // independent simple implementation (different algorithm)
//     inputs: string[] }        // full stdin for each test; first 2 are the visible examples
//
// Expected outputs are NEVER hand-written: they are produced by running `solve`,
// and a problem is rejected unless `brute` agrees on every input. Both functions
// are executed in a clean sandbox (no closure variables, no Node APIs), which
// also guarantees they are self-contained.
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import vm from "node:vm";

const here = dirname(fileURLToPath(import.meta.url));
const authoringDir = join(here, "data", "authoring");
const onlyBatch = process.argv.includes("--batch")
  ? process.argv[process.argv.indexOf("--batch") + 1]
  : null;

const MIN_INPUTS = 6;
const MAX_INPUTS = 10;
const MAX_INPUT_CHARS = 20_000;
const RUN_TIMEOUT_MS = 4_000;
const MIN_TEXT = { description: 60, inputFormat: 10, outputFormat: 5, constraints: 5 };

function runIsolated(fn, input) {
  // Re-create the function from its source in an empty context so it cannot
  // lean on module scope, closures, require(), process, etc.
  const sandbox = vm.createContext({});
  const wrapper = new vm.Script(`(${fn.toString()})`, { filename: "solution" });
  const f = wrapper.runInContext(sandbox, { timeout: RUN_TIMEOUT_MS });
  sandbox.__f = f;
  sandbox.__input = input;
  const out = new vm.Script("String(__f(__input))").runInContext(sandbox, { timeout: RUN_TIMEOUT_MS });
  return out;
}

const normalize = (s) =>
  String(s).replace(/\r\n/g, "\n").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "");

// A batch may be split across batch-N.mjs, batch-N-a.mjs, batch-N-b.mjs ... —
// they are grouped by N and checked against todo-N.json as one batch.
const groups = new Map();
for (const f of readdirSync(authoringDir).filter((f) => /^batch-\d+(-[a-z0-9]+)?\.mjs$/.test(f)).sort()) {
  const num = f.match(/^batch-(\d+)/)[1];
  if (onlyBatch && num !== onlyBatch) continue;
  groups.set(num, [...(groups.get(num) ?? []), f]);
}
const files = [...groups.keys()];

if (files.length === 0) {
  console.error("No batch files found" + (onlyBatch ? ` for batch ${onlyBatch}` : "") + ".");
  process.exit(1);
}

const built = [];
const problemsSeen = new Set();
let errors = 0;
const fail = (slug, msg) => {
  errors++;
  console.log(`  ✗ ${slug}: ${msg}`);
};

for (const num of files) {
  const todoPath = join(authoringDir, `todo-${num}.json`);
  const todo = existsSync(todoPath) ? JSON.parse(readFileSync(todoPath, "utf8")) : [];
  const problems = [];
  for (const file of groups.get(num)) {
    const mod = await import(pathToFileURL(join(authoringDir, file)).href + `?t=${Date.now()}`);
    problems.push(...mod.default);
  }
  console.log(`\nbatch ${num} (${groups.get(num).join(", ")}): ${problems.length} problems (todo list: ${todo.length})`);

  const authored = new Set(problems.map((p) => p.slug));
  for (const t of todo) if (!authored.has(t.slug)) fail(t.slug, "listed in todo but missing from the batch");

  for (const p of problems) {
    const before = errors;
    if (problemsSeen.has(p.slug)) fail(p.slug, "duplicate slug");
    problemsSeen.add(p.slug);
    const meta = todo.find((t) => t.slug === p.slug);
    if (todo.length && !meta) fail(p.slug, "slug is not in this batch's todo list");

    for (const [field, min] of Object.entries(MIN_TEXT)) {
      if (typeof p[field] !== "string" || p[field].trim().length < min) fail(p.slug, `field "${field}" missing or too short`);
    }
    if (typeof p.solve !== "function" || typeof p.brute !== "function") {
      fail(p.slug, "solve and brute must both be functions");
      continue;
    }
    if (!Array.isArray(p.inputs) || p.inputs.length < MIN_INPUTS || p.inputs.length > MAX_INPUTS) {
      fail(p.slug, `needs ${MIN_INPUTS}–${MAX_INPUTS} inputs, got ${p.inputs?.length}`);
      continue;
    }
    if (new Set(p.inputs).size !== p.inputs.length) fail(p.slug, "duplicate inputs");

    const outputs = [];
    p.inputs.forEach((input, i) => {
      if (typeof input !== "string") return fail(p.slug, `input ${i} is not a string`);
      if (input.length > MAX_INPUT_CHARS) return fail(p.slug, `input ${i} is ${input.length} chars (max ${MAX_INPUT_CHARS})`);
      let a, b;
      try { a = runIsolated(p.solve, input); } catch (e) { return fail(p.slug, `solve crashed on input ${i}: ${String(e.message).split("\n")[0]}`); }
      try { b = runIsolated(p.brute, input); } catch (e) { return fail(p.slug, `brute crashed on input ${i}: ${String(e.message).split("\n")[0]}`); }
      if (normalize(a) !== normalize(b)) {
        return fail(p.slug, `solve and brute DISAGREE on input ${i}: ${JSON.stringify(input.slice(0, 80))} → solve=${JSON.stringify(normalize(a).slice(0, 60))} brute=${JSON.stringify(normalize(b).slice(0, 60))}`);
      }
      if (normalize(a) === "" || /undefined|NaN|\[object/.test(a)) return fail(p.slug, `suspicious output on input ${i}: ${JSON.stringify(a.slice(0, 40))}`);
      outputs.push(normalize(a));
    });
    if (outputs.length === p.inputs.length) {
      const distinct = new Set(outputs);
      const yesNo = outputs.every((o) => o === "true" || o === "false");
      if (yesNo) {
        // A true/false problem can only have two answers — but both must occur,
        // otherwise "always print true" would pass.
        if (distinct.size < 2) fail(p.slug, `yes/no problem where every test answers "${outputs[0]}" — include both outcomes`);
      } else if (distinct.size < Math.min(3, p.inputs.length)) {
        fail(p.slug, `outputs are nearly constant (${distinct.size} distinct) — tests don't discriminate`);
      }
    }

    if (errors === before) {
      built.push({
        slug: p.slug,
        title: meta?.title ?? p.slug,
        difficulty: meta?.difficulty,
        pattern: meta?.pattern,
        description: p.description.trim(),
        constraints: p.constraints.trim(),
        inputFormat: p.inputFormat.trim(),
        outputFormat: p.outputFormat.trim(),
        hint: p.hint?.trim() || null,
        // First two are the visible examples; the rest are hidden.
        testCases: p.inputs.map((input, i) => ({ input, expectedOutput: outputs[i], isHidden: i >= 2 })),
      });
    }
  }
}

console.log(`\n${built.length} problems verified, ${errors} error(s).`);
if (errors > 0) process.exit(1);
if (!onlyBatch) {
  writeFileSync(join(here, "data", "judge-problems-extra.json"), JSON.stringify(built, null, 1));
  console.log(`Wrote scripts/data/judge-problems-extra.json (${built.length} problems).`);
}
