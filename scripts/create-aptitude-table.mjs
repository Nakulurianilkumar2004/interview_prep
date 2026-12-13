// Creates only the aptitude-test table. Safe to run again.
// Usage: node --env-file=.env.local scripts/create-aptitude-table.mjs
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

await sql`
  CREATE TABLE IF NOT EXISTS aptitude_attempts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL,
    kind varchar(20) NOT NULL,
    questions jsonb NOT NULL,
    answers jsonb,
    score integer,
    total integer NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    finished_at timestamptz,
    CONSTRAINT aptitude_attempts_user_id_users_id_fk
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`;
await sql`CREATE INDEX IF NOT EXISTS aptitude_attempts_user_idx ON aptitude_attempts (user_id, created_at)`;
console.log("aptitude_attempts is ready");
