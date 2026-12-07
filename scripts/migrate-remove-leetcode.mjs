// Removes the unused external-practice link columns from dsa_problems —
// every problem is solved inside the platform now.
//
//   node --env-file=.env.local scripts/migrate-remove-leetcode.mjs
//
// Safe to re-run (IF EXISTS). Only link data is lost; problems, test cases and
// student progress are untouched.
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Run with: node --env-file=.env.local scripts/migrate-remove-leetcode.mjs");
  process.exit(1);
}
const sql = neon(process.env.DATABASE_URL);

await sql.query("ALTER TABLE dsa_problems DROP COLUMN IF EXISTS leetcode_url, DROP COLUMN IF EXISTS gfg_url");

const cols = await sql.query(
  "select column_name from information_schema.columns where table_name = 'dsa_problems' and column_name in ('leetcode_url','gfg_url')",
);
const problems = (await sql.query("select count(*)::int n from dsa_problems"))[0].n;
console.log(`Link columns remaining: ${cols.length} (want 0). Problems intact: ${problems}.`);
