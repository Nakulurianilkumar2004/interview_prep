// Runs every tests/*.test.ts with Node's built-in test runner (through tsx so
// TypeScript and the "@/..." path alias work). Lists the files itself because
// Node 20 does not expand globs and Windows shells do not either.
import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";

const files = readdirSync("tests").filter((f) => f.endsWith(".test.ts")).map((f) => `tests/${f}`);
const res = spawnSync("npx", ["tsx", "--test", ...files], { stdio: "inherit", shell: true });
process.exit(res.status ?? 1);
