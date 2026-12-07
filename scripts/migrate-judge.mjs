// Additive migration: brings back in-platform code execution (problem
// statements, test cases, submissions) on top of the redesign schema.
//
//   node --env-file=.env.local scripts/migrate-judge.mjs
//
// Only creates things (IF NOT EXISTS) — it never drops or rewrites data, so it
// is safe to re-run. Then load the problems with `npm run db:seed`.
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Run with: node --env-file=.env.local scripts/migrate-judge.mjs");
  process.exit(1);
}
const sql = neon(process.env.DATABASE_URL);

const statements = [
  `DO $$ BEGIN
     CREATE TYPE submission_status AS ENUM ('PENDING','ACCEPTED','WRONG_ANSWER','RUNTIME_ERROR','COMPILE_ERROR','TIME_LIMIT_EXCEEDED');
   EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
  `ALTER TABLE dsa_problems
     ADD COLUMN IF NOT EXISTS description text,
     ADD COLUMN IF NOT EXISTS "constraints" text,
     ADD COLUMN IF NOT EXISTS input_format text,
     ADD COLUMN IF NOT EXISTS output_format text,
     ADD COLUMN IF NOT EXISTS starter_code text,
     ADD COLUMN IF NOT EXISTS solution_explanation text`,
  `CREATE TABLE IF NOT EXISTS dsa_test_cases (
     id uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
     problem_id uuid NOT NULL REFERENCES dsa_problems(id) ON DELETE CASCADE,
     input text NOT NULL,
     expected_output text NOT NULL,
     is_hidden boolean DEFAULT false NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS dsa_test_cases_problem_idx ON dsa_test_cases (problem_id)`,
  `CREATE TABLE IF NOT EXISTS dsa_submissions (
     id uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
     user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     problem_id uuid NOT NULL REFERENCES dsa_problems(id) ON DELETE CASCADE,
     language varchar(50) NOT NULL,
     code text NOT NULL,
     status submission_status DEFAULT 'PENDING' NOT NULL,
     runtime_ms integer,
     test_cases_passed integer DEFAULT 0 NOT NULL,
     total_test_cases integer DEFAULT 0 NOT NULL,
     created_at timestamp with time zone DEFAULT now() NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS dsa_submissions_user_problem_idx ON dsa_submissions (user_id, problem_id, created_at DESC)`,
];

for (const s of statements) await sql.query(s);
const cols = await sql.query(
  "select column_name from information_schema.columns where table_name = 'dsa_problems' and column_name in ('description','input_format','starter_code')",
);
console.log(`Applied ${statements.length} statements. dsa_problems judge columns present: ${cols.length}/3`);
