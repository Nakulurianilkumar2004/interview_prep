import { sql } from "drizzle-orm";
import { db } from "@/lib/db";

export type ScanCreditSource = "PRO_CREDIT" | "WELCOME";

/**
 * Atomically claim one scan credit: the Pro pool first, then the lifetime
 * welcome scan. Each attempt is a single guarded statement, so concurrent
 * scans can never overspend — Postgres row locking serializes the updates
 * and the loser's predicate matches nothing.
 *
 * Returns which pool paid, or null when both are exhausted.
 */
export async function consumeScanCredit(userId: string): Promise<ScanCreditSource | null> {
  const pro = await db.execute(sql`
    UPDATE user_entitlements
    SET scan_credits_remaining = scan_credits_remaining - 1, updated_at = now()
    WHERE user_id = ${userId}
      AND scan_credits_remaining > 0
      AND pro_expires_at > now()
    RETURNING user_id
  `);
  if (pro.rows.length > 0) return "PRO_CREDIT";

  // Also creates the entitlements row for first-time free users.
  const welcome = await db.execute(sql`
    INSERT INTO user_entitlements (user_id, welcome_scan_used)
    VALUES (${userId}, true)
    ON CONFLICT (user_id) DO UPDATE SET welcome_scan_used = true, updated_at = now()
    WHERE user_entitlements.welcome_scan_used = false
    RETURNING user_id
  `);
  if (welcome.rows.length > 0) return "WELCOME";

  return null;
}

// Compensation when the AI deep report fails after a successful claim —
// the credit pays for the AI layer, so a scan without a report is free.
export async function refundScanCredit(userId: string, source: ScanCreditSource): Promise<void> {
  if (source === "PRO_CREDIT") {
    await db.execute(sql`
      UPDATE user_entitlements
      SET scan_credits_remaining = scan_credits_remaining + 1, updated_at = now()
      WHERE user_id = ${userId}
    `);
  } else {
    await db.execute(sql`
      UPDATE user_entitlements
      SET welcome_scan_used = false, updated_at = now()
      WHERE user_id = ${userId}
    `);
  }
}

/** Claims one mock interview from an active pass. There are no free ones. */
export async function consumeInterviewCredit(userId: string): Promise<boolean> {
  const claimed = await db.execute(sql`
    UPDATE user_entitlements
    SET interview_credits_remaining = interview_credits_remaining - 1, updated_at = now()
    WHERE user_id = ${userId}
      AND interview_credits_remaining > 0
      AND pro_expires_at > now()
    RETURNING user_id
  `);
  return claimed.rows.length > 0;
}

export async function refundInterviewCredit(userId: string): Promise<void> {
  await db.execute(sql`
    UPDATE user_entitlements
    SET interview_credits_remaining = interview_credits_remaining + 1, updated_at = now()
    WHERE user_id = ${userId}
  `);
}

/** Claims the one free aptitude or company test. False once it is used. */
export async function claimFreeTest(userId: string): Promise<boolean> {
  const claimed = await db.execute(sql`
    INSERT INTO user_entitlements (user_id, free_test_used)
    VALUES (${userId}, true)
    ON CONFLICT (user_id) DO UPDATE SET free_test_used = true, updated_at = now()
    WHERE user_entitlements.free_test_used = false
    RETURNING user_id
  `);
  return claimed.rows.length > 0;
}

export async function refundFreeTest(userId: string): Promise<void> {
  await db.execute(sql`
    UPDATE user_entitlements SET free_test_used = false, updated_at = now() WHERE user_id = ${userId}
  `);
}

/**
 * Records the free user's one resume template. True when this template is (now)
 * theirs, false when they already picked a different one.
 */
export async function claimFreeTemplate(userId: string, templateId: string): Promise<boolean> {
  const claimed = await db.execute(sql`
    INSERT INTO user_entitlements (user_id, free_template_id)
    VALUES (${userId}, ${templateId})
    ON CONFLICT (user_id) DO UPDATE SET free_template_id = ${templateId}, updated_at = now()
    WHERE user_entitlements.free_template_id IS NULL OR user_entitlements.free_template_id = ${templateId}
    RETURNING user_id
  `);
  return claimed.rows.length > 0;
}
