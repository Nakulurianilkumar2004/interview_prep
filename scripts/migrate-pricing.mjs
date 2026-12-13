// One ₹49 pass with monthly limits. Adds the new columns and updates the plan
// rows. Nothing is deleted, and it is safe to run again.
// Usage: node --env-file=.env.local scripts/migrate-pricing.mjs
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

await sql`ALTER TABLE plans ADD COLUMN IF NOT EXISTS interview_credits integer NOT NULL DEFAULT 0`;
await sql`ALTER TABLE user_entitlements ADD COLUMN IF NOT EXISTS interview_credits_remaining integer NOT NULL DEFAULT 0`;
await sql`ALTER TABLE user_entitlements ADD COLUMN IF NOT EXISTS free_test_used boolean NOT NULL DEFAULT false`;
await sql`ALTER TABLE user_entitlements ADD COLUMN IF NOT EXISTS free_template_id varchar(50)`;

// Keep these values in step with PRO_PASS in lib/billing/limits.ts.
await sql`
  INSERT INTO plans (name, slug, price_in_paise, duration_days, scan_credits, interview_credits, is_active)
  VALUES ('Pro 1-Month Pass', 'pro-1m', 4900, 30, 3, 3, true)
  ON CONFLICT (slug) DO UPDATE SET
    name = excluded.name, price_in_paise = excluded.price_in_paise, duration_days = excluded.duration_days,
    scan_credits = excluded.scan_credits, interview_credits = excluded.interview_credits, is_active = true`;
// Old payments point at this row, so it is switched off rather than removed.
await sql`UPDATE plans SET is_active = false WHERE slug <> 'pro-1m'`;

console.log(await sql`SELECT slug, price_in_paise, duration_days, scan_credits, interview_credits, is_active FROM plans`);
