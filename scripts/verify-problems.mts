// End-to-end check of the DSA problem set, through the same code a student's
// submission goes through:
//
//   npm run verify:problems
//
//  1. JavaScript: every problem's reference solution is wrapped as a *student
//     program* (reads stdin, console.log) and executed by the REAL
//     public/workers/javascript-worker.js; its stdout is graded with the REAL
//     lib/dsa/grading.ts against every stored test case. All must pass.
//  2. Negative controls: a program that prints nothing, and one that prints a
//     constant, must NOT pass every test of any problem (tests discriminate).
//  3. Python: hand-written Python solutions run through the real
//     public/workers/python-worker.js RUNNER script (executed with CPython; the
//     browser uses the identical script under Pyodide) and are graded the same.
//  4. Data hygiene: unique slugs, hidden tests present, no empty expectations.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import vm from "node:vm";
import { outputsMatch } from "../lib/dsa/grading";

const root = process.cwd();
type TestCase = { input: string; expectedOutput: string; isHidden: boolean };
type Problem = { slug: string; title: string; testCases: TestCase[] };

const problems: Problem[] = JSON.parse(readFileSync(join(root, "scripts/data/judge-problems-extra.json"), "utf8"));
let failures = 0;
const fail = (msg: string) => {
  failures++;
  console.log("  ✗ " + msg);
};

// ── load the reference solutions from the authoring batches ──────────────
const authoring = join(root, "scripts/data/authoring");
const solutions = new Map<string, (input: string) => unknown>();
for (const f of readdirSync(authoring).filter((f) => /^batch-\d+(-[a-z0-9]+)?\.mjs$/.test(f))) {
  const mod = await import(pathToFileURL(join(authoring, f)).href);
  for (const p of mod.default) solutions.set(p.slug, p.solve);
}

// ── run a program through the real JS worker ─────────────────────────────
const workerSource = readFileSync(join(root, "public/workers/javascript-worker.js"), "utf8");
function runInJsWorker(code: string, input: string): { stdout: string; error?: string } {
  let reply: { stdout?: string; error?: string } = {};
  const self = {
    onmessage: null as null | ((e: { data: unknown }) => void),
    postMessage: (m: typeof reply) => {
      reply = m;
    },
  };
  vm.runInNewContext(workerSource, { self, performance, console }, { timeout: 5_000 });
  self.onmessage!({ data: { id: 1, code, input } });
  return { stdout: reply.stdout ?? "", error: reply.error };
}

const studentProgram = (solve: (i: string) => unknown) =>
  `const __input = require("fs").readFileSync(0, "utf8");\nconst __solve = ${solve.toString()};\nconsole.log(__solve(__input));`;

console.log(`Checking ${problems.length} problems...\n`);

// ── 4. data hygiene ──────────────────────────────────────────────────────
const slugs = new Set<string>();
for (const p of problems) {
  if (slugs.has(p.slug)) fail(`${p.slug}: duplicate slug`);
  slugs.add(p.slug);
  if (p.testCases.length < 6) fail(`${p.slug}: only ${p.testCases.length} test cases`);
  if (!p.testCases.some((t) => t.isHidden)) fail(`${p.slug}: no hidden test case`);
  if (p.testCases.some((t) => !t.expectedOutput.trim())) fail(`${p.slug}: empty expected output`);
  if (!solutions.has(p.slug)) fail(`${p.slug}: no reference solution in scripts/data/authoring`);
}

// ── 1 + 2. JavaScript end-to-end + negative controls ─────────────────────
let jsCases = 0;
for (const p of problems) {
  const solve = solutions.get(p.slug);
  if (!solve) continue;
  const program = studentProgram(solve);
  for (const [i, t] of p.testCases.entries()) {
    jsCases++;
    const r = runInJsWorker(program, t.input);
    if (r.error) fail(`${p.slug} test ${i + 1}: runtime error ${r.error}`);
    else if (!outputsMatch(r.stdout, t.expectedOutput)) {
      fail(`${p.slug} test ${i + 1}: expected ${JSON.stringify(t.expectedOutput.slice(0, 40))} got ${JSON.stringify(r.stdout.slice(0, 40))}`);
    }
  }
  const passesAll = (answer: (t: TestCase) => string) => p.testCases.every((t) => outputsMatch(answer(t), t.expectedOutput));
  if (passesAll(() => "")) fail(`${p.slug}: printing nothing passes every test`);
  for (const c of new Set(p.testCases.map((t) => t.expectedOutput))) {
    if (passesAll(() => c)) fail(`${p.slug}: constant output ${JSON.stringify(c.slice(0, 20))} passes every test`);
  }
  // Two visible examples alone must not be enough to pass the whole problem.
  const visible = p.testCases.filter((t) => !t.isHidden);
  const lookup = new Map(visible.map((t) => [t.input, t.expectedOutput]));
  if (passesAll((t) => lookup.get(t.input) ?? "")) fail(`${p.slug}: hard-coding the visible examples passes every test`);
}
console.log(`JavaScript: ${jsCases} test cases executed through the real worker + grader.`);

// ── 3. Python through the real worker script ─────────────────────────────
const pySource = readFileSync(join(root, "public/workers/python-worker.js"), "utf8");
const runner = pySource.match(/const RUNNER = `([\s\S]*?)`;/)?.[1];
if (!runner) throw new Error("could not find RUNNER in python-worker.js");

const harness = `
import sys, json
payload = json.load(sys.stdin)
src = payload["runner"].strip().split("\\n")
g = {"__user_code": payload["code"], "__user_input": payload["input"]}
exec("\\n".join(src[:-1]), g)
out, err = eval(src[-1], g)
print(json.dumps({"stdout": out, "error": err}))
`;
function runPython(code: string, input: string): { stdout: string; error: string | null } {
  const res = spawnSync("python", ["-I", "-c", harness], {
    input: JSON.stringify({ runner, code, input }),
    encoding: "utf8",
    timeout: 10_000,
  });
  if (res.status !== 0) throw new Error("python harness failed: " + res.stderr);
  return JSON.parse(res.stdout);
}

const pythonSolutions: Record<string, string> = {
  "sum-of-array": `print(sum(map(int, input().split())))`,
  "two-sum": `a = list(map(int, input().split()))\nt = int(input())\nseen = {}\nfor i, x in enumerate(a):\n    if t - x in seen:\n        print(seen[t - x], i)\n        break\n    seen[x] = i`,
  fizzbuzz: `n = int(input())\nfor i in range(1, n + 1):\n    print("FizzBuzz" if i % 15 == 0 else "Fizz" if i % 3 == 0 else "Buzz" if i % 5 == 0 else i)`,
  "valid-parentheses": `s = input()\nst = []\npair = {")": "(", "]": "[", "}": "{"}\nok = True\nfor c in s:\n    if c in "([{":\n        st.append(c)\n    elif not st or st.pop() != pair[c]:\n        ok = False\n        break\nprint("true" if ok and not st else "false")`,
  "longest-common-prefix": `import sys\nlines = sys.stdin.read().split("\\n")\nn = int(lines[0])\nw = lines[1:1 + n]\np = w[0]\nfor s in w:\n    while not s.startswith(p):\n        p = p[:-1]\nprint(p)`,
  "matrix-transpose": `r, c = map(int, input().split())\nm = [input().split() for _ in range(r)]\nfor j in range(c):\n    print(" ".join(m[i][j] for i in range(r)))`,
  "reverse-words-in-a-string": `print(" ".join(reversed(input().split())))`,
  "climbing-stairs": `n = int(input())\na, b = 1, 1\nfor _ in range(n - 1):\n    a, b = b, a + b\nprint(b if n > 1 else 1)`,
  "kth-largest-element": `a = list(map(int, input().split()))\nk = int(input())\nprint(sorted(a, reverse=True)[k - 1])`,
  "merge-intervals": `n = int(input())\niv = sorted(tuple(map(int, input().split())) for _ in range(n))\nout = []\nfor s, e in iv:\n    if out and s <= out[-1][1]:\n        out[-1][1] = max(out[-1][1], e)\n    else:\n        out.append([s, e])\nfor s, e in out:\n    print(s, e)`,
  "number-of-islands": `import sys\nsys.setrecursionlimit(10000)\nr, c = map(int, input().split())\ng = [list(map(int, input().split())) for _ in range(r)]\ndef dfs(i, j):\n    if i < 0 or j < 0 or i >= r or j >= c or g[i][j] != 1:\n        return\n    g[i][j] = 2\n    dfs(i + 1, j); dfs(i - 1, j); dfs(i, j + 1); dfs(i, j - 1)\ncnt = 0\nfor i in range(r):\n    for j in range(c):\n        if g[i][j] == 1:\n            cnt += 1\n            dfs(i, j)\nprint(cnt)`,
  "bfs-traversal-order": `from collections import deque\nn, e = map(int, input().split())\nadj = [[] for _ in range(n)]\nfor _ in range(e):\n    u, v = map(int, input().split())\n    adj[u].append(v); adj[v].append(u)\nseen = {0}; order = []; q = deque([0])\nwhile q:\n    u = q.popleft(); order.append(u)\n    for v in sorted(adj[u]):\n        if v not in seen:\n            seen.add(v); q.append(v)\nprint(*order)`,
};

let pyCases = 0;
for (const [slug, code] of Object.entries(pythonSolutions)) {
  const p = problems.find((x) => x.slug === slug);
  if (!p) {
    fail(`python sample for unknown problem ${slug}`);
    continue;
  }
  for (const [i, t] of p.testCases.entries()) {
    pyCases++;
    const r = runPython(code, t.input);
    if (r.error) fail(`python ${slug} test ${i + 1}: ${r.error.split("\n").slice(-2).join(" ")}`);
    else if (!outputsMatch(r.stdout, t.expectedOutput)) fail(`python ${slug} test ${i + 1}: expected ${JSON.stringify(t.expectedOutput.slice(0, 40))} got ${JSON.stringify(r.stdout.slice(0, 40))}`);
  }
}
// Runner behaviour: errors are reported, SystemExit is not an error, stdin is isolated per run.
const boom = runPython(`print(1/0)`, "");
if (!boom.error?.includes("ZeroDivisionError")) fail("python runner did not report a runtime error");
const ex = runPython(`import sys\nprint("hi")\nsys.exit(0)`, "");
if (ex.error || ex.stdout.trim() !== "hi") fail("python runner mishandled SystemExit");
console.log(`Python: ${pyCases} test cases across ${Object.keys(pythonSolutions).length} problems through the real runner script.`);

// ── JS runner behaviour ──────────────────────────────────────────────────
const jsErr = runInJsWorker(`throw new Error("x")`, "");
if (!jsErr.error) fail("js worker did not report a thrown error");
const jsWrite = runInJsWorker(`process.stdout.write("a");console.log("b")`, "");
if (jsWrite.stdout !== "ab\n") fail("js worker process.stdout.write/console.log mishandled");

console.log(failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
