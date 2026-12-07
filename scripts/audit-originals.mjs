// Audit: does the verified reference solution (batch-0) reproduce the expected
// outputs that were hand-written in the ORIGINAL judge-problems.json?
//   node scripts/audit-originals.mjs
// Any line printed here is a case where the original data disagreed with a
// reference solution that was itself cross-checked against a brute force.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import vm from "node:vm";

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, "data", "authoring");
const original = JSON.parse(readFileSync(join(here, "data", "judge-problems.json"), "utf8"));
const norm = (s) => String(s).replace(/\r\n/g, "\n").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "");

let checked = 0, bad = 0;
for (const f of readdirSync(dir).filter((f) => /^batch-0(-[a-z0-9]+)?\.mjs$/.test(f))) {
  const mod = await import(pathToFileURL(join(dir, f)).href);
  for (const p of mod.default) {
    const o = original.find((x) => x.slug === p.slug);
    const fn = new vm.Script(`(${p.solve.toString()})`).runInContext(vm.createContext({}));
    for (const t of o.testCases) {
      checked++;
      let got;
      try { got = norm(fn(t.input)); } catch (e) { got = "CRASH " + e.message; }
      if (got !== norm(t.expectedOutput)) {
        bad++;
        console.log(`MISMATCH ${p.slug}: input=${JSON.stringify(t.input).slice(0, 70)} original=${JSON.stringify(t.expectedOutput)} reference=${JSON.stringify(got)}`);
      }
    }
  }
}
console.log(`${checked} original test cases checked, ${bad} disagree.`);
