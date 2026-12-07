import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { getJobFeedStatus } from "@/services/dashboard.service";
import { syncAllJobSources } from "@/services/jobs.service";

// Keeps the job feed fresh with NO external scheduler: when someone opens the
// dashboard or the job feed and the data is older than STALE_AFTER_HOURS, one
// request refreshes it in the background (see `after()` in those pages).
//
// A row in rate_limits acts as a cross-instance lock, so on serverless hosts
// where many instances run at once, only one of them starts a sync per window.
const STALE_AFTER_HOURS = 12;
const LOCK_KEY = "job-sync";

/** Atomically claims the next sync; false if one already ran inside the window. */
async function claimSync(): Promise<boolean> {
  const result = await db.execute(sql`
    INSERT INTO rate_limits (key, window_start, count)
    VALUES (${LOCK_KEY}, now(), 1)
    ON CONFLICT (key) DO UPDATE SET window_start = now(), count = 1
      WHERE rate_limits.window_start <= now() - make_interval(hours => ${STALE_AFTER_HOURS})
    RETURNING key
  `);
  return result.rows.length > 0;
}

/** After a failed run, allow another attempt in 30 minutes instead of waiting the full window. */
async function allowRetrySoon() {
  await db.execute(sql`
    UPDATE rate_limits
    SET window_start = now() - make_interval(hours => ${STALE_AFTER_HOURS}) + interval '30 minutes'
    WHERE key = ${LOCK_KEY}
  `);
}

export async function refreshJobFeedIfStale(): Promise<void> {
  try {
    const { total, latest } = await getJobFeedStatus();
    const ageHours = latest ? (Date.now() - latest.getTime()) / (60 * 60 * 1000) : Infinity;
    if (total > 0 && ageHours < STALE_AFTER_HOURS) return;

    if (!(await claimSync())) return;

    const summary = await syncAllJobSources();
    const failed = Object.entries(summary).filter(([, s]) => s.error);
    if (failed.length === Object.keys(summary).length) await allowRetrySoon();
  } catch (err) {
    console.error("Job feed refresh failed:", err);
    await allowRetrySoon().catch(() => {});
  }
}
