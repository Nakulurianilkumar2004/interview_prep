import { sql } from "drizzle-orm";
import { db } from "@/lib/db";

export type ScanCreditSource = "PRO_CREDIT" | "WELCOME";

export class ScanCreditExhaustedError extends Error {
  constructor() {
    super("No ATS scan credits left. Buy a Pro pass to keep scanning.");
    this.name = "ScanCreditExhaustedError";
  }
}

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
