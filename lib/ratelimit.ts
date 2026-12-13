import { sql } from "drizzle-orm";
import { db } from "@/lib/db";

// Fixed-window request limiter backed by Postgres (the rate_limits table), so
// the app needs no extra service. Each check is ONE atomic upsert: it starts a
// new window when the old one has expired, otherwise bumps the counter, and
// compares the result with the limit.
//
// These are short burst caps. Paid limits live in lib/billing/credits.ts (scan
// credits); they only stop a script firing requests faster than the credit
// and abuse checks can react.
type LimiterConfig = { name: string; limit: number; windowSeconds: number };

const LIMITERS = {
  ai: { name: "ai", limit: 8, windowSeconds: 60 },
  interview: { name: "interview", limit: 30, windowSeconds: 60 },
  aptitude: { name: "aptitude", limit: 20, windowSeconds: 60 },
  // Password and profile changes.
  account: { name: "account", limit: 8, windowSeconds: 60 },
  // Guards the CPU-bound PDF text extraction.
  pdf: { name: "pdf-parse", limit: 5, windowSeconds: 60 },
  submit: { name: "dsa-submit", limit: 10, windowSeconds: 60 },
  // Fetching every test input (hidden ones included) for an in-browser submit.
  dsaTests: { name: "dsa-tests", limit: 30, windowSeconds: 60 },
  // Autosave fires on a debounce; this only stops a script hammering it.
  builderSave: { name: "builder-save", limit: 40, windowSeconds: 60 },
  // Slows password guessing and mass sign-ups; keyed by client IP because the
  // caller isn't authenticated yet.
  auth: { name: "auth", limit: 10, windowSeconds: 60 },
} satisfies Record<string, LimiterConfig>;

export type RateLimitResult = { success: boolean; retryAfterSeconds: number };

async function check(cfg: LimiterConfig, identifier: string): Promise<RateLimitResult> {
  const key = `${cfg.name}:${identifier}`.slice(0, 200);
  const window = cfg.windowSeconds;

  try {
    const result = await db.execute(sql`
      INSERT INTO rate_limits (key, window_start, count)
      VALUES (${key}, now(), 1)
      ON CONFLICT (key) DO UPDATE SET
        window_start = CASE WHEN rate_limits.window_start <= now() - make_interval(secs => ${window})
                            THEN now() ELSE rate_limits.window_start END,
        count = CASE WHEN rate_limits.window_start <= now() - make_interval(secs => ${window})
                     THEN 1 ELSE rate_limits.count + 1 END
      RETURNING count,
        EXTRACT(EPOCH FROM (window_start + make_interval(secs => ${window}) - now()))::float AS remaining
    `);

    // Housekeeping: now and then, drop counters nobody has touched for a day.
    if (Math.random() < 0.01) {
      void db
        .execute(sql`DELETE FROM rate_limits WHERE window_start < now() - interval '1 day'`)
        .catch(() => {});
    }

    const row = result.rows[0] as { count: number | string; remaining: number | string };
    return {
      success: Number(row.count) <= cfg.limit,
      retryAfterSeconds: Math.max(1, Math.ceil(Number(row.remaining))),
    };
  } catch (err) {
    // Fail open: a database hiccup must not lock everyone out of signing in
    // or running code. (Paid usage is still capped separately by credits.)
    console.error("Rate limit check failed, allowing request through:", err);
    return { success: true, retryAfterSeconds: 0 };
  }
}

export const checkAiLimit = (userId: string) => check(LIMITERS.ai, userId);
export const checkInterviewLimit = (userId: string) => check(LIMITERS.interview, userId);
export const checkAptitudeLimit = (userId: string) => check(LIMITERS.aptitude, userId);
export const checkAccountLimit = (userId: string) => check(LIMITERS.account, userId);
export const checkPdfParseLimit = (userId: string) => check(LIMITERS.pdf, userId);
export const checkDsaSubmitLimit = (userId: string) => check(LIMITERS.submit, userId);
export const checkDsaTestsLimit = (userId: string) => check(LIMITERS.dsaTests, userId);
export const checkAuthLimit = (ip: string) => check(LIMITERS.auth, ip);
export const checkBuilderSaveLimit = (userId: string) => check(LIMITERS.builderSave, userId);
