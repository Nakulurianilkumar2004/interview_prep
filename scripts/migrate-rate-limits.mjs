// Adds the rate_limits table that replaces Redis for request limiting.
//
//   node --env-file=.env.local scripts/migrate-rate-limits.mjs
//
// Additive and safe to re-run (IF NOT EXISTS).
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Run with: node --env-file=.env.local scripts/migrate-rate-limits.mjs");
  process.exit(1);
}
const sql = neon(process.env.DATABASE_URL);

await sql.query(`CREATE TABLE IF NOT EXISTS rate_limits (
  key varchar(255) PRIMARY KEY NOT NULL,
  window_start timestamp with time zone DEFAULT now() NOT NULL,
  count integer DEFAULT 0 NOT NULL
)`);
await sql.query("CREATE INDEX IF NOT EXISTS rate_limits_window_idx ON rate_limits (window_start)");

const exists = await sql.query("select to_regclass('public.rate_limits') as t");
console.log("rate_limits table:", exists[0].t ? "ready" : "MISSING");
