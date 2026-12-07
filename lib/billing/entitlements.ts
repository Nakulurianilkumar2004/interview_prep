import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { userEntitlements } from "@/lib/db/schema";

export type Entitlements = {
  isPro: boolean;
  proExpiresAt: Date | null;
  /** Whole days of Pro access left (ceil), 0 when not Pro. */
  proDaysLeft: number;
  /** Reported as 0 while the pass is expired (balance is frozen, not lost). */
  scanCreditsRemaining: number;
  welcomeScanAvailable: boolean;
};

const FREE_DEFAULTS: Entitlements = {
  isPro: false,
  proExpiresAt: null,
  proDaysLeft: 0,
  scanCreditsRemaining: 0,
  welcomeScanAvailable: true,
};

// Pro = pro_expires_at in the future, checked lazily at read time — no cron
// ever flips a flag.
export async function getEntitlements(userId: string): Promise<Entitlements> {
  const [row] = await db
    .select()
    .from(userEntitlements)
    .where(eq(userEntitlements.userId, userId))
    .limit(1);

  if (!row) return { ...FREE_DEFAULTS };

  const now = Date.now();
  const isPro = row.proExpiresAt !== null && row.proExpiresAt.getTime() > now;
  return {
    isPro,
    proExpiresAt: row.proExpiresAt,
    // Rounded (not ceil'd) so a just-bought 30-day pass reads "30", not "31",
    // despite small DB/app clock differences; never shows 0 while still Pro.
    proDaysLeft: isPro
      ? Math.max(1, Math.round((row.proExpiresAt!.getTime() - now) / (24 * 60 * 60 * 1000)))
      : 0,
    scanCreditsRemaining: isPro ? row.scanCreditsRemaining : 0,
    welcomeScanAvailable: !row.welcomeScanUsed,
  };
}

export async function isPro(userId: string): Promise<boolean> {
  return (await getEntitlements(userId)).isPro;
}
