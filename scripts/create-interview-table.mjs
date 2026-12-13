// Creates only the mock-interview table. Safe to run again.
// Usage: node --env-file=.env.local scripts/create-interview-table.mjs
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

await sql`
  CREATE TABLE IF NOT EXISTS interview_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL,
    type varchar(20) NOT NULL,
    role varchar(50) NOT NULL,
    difficulty varchar(20) NOT NULL,
    turns jsonb NOT NULL,
    answered integer NOT NULL DEFAULT 0,
    report jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT interview_sessions_user_id_users_id_fk
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`;
await sql`CREATE INDEX IF NOT EXISTS interview_sessions_user_idx ON interview_sessions (user_id, created_at)`;
console.log("interview_sessions is ready");
