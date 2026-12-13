import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { userEntitlements } from "@/lib/db/schema";

export type Entitlements = {
  isPro: boolean;
  proExpiresAt: Date | null;
  /** Whole days of Pro access left (ceil), 0 when not Pro. */
  proDaysLeft: number;
  /** Both balances read 0 once the pass has expired. */
  scanCreditsRemaining: number;
  interviewCreditsRemaining: number;
  welcomeScanAvailable: boolean;
  freeTestAvailable: boolean;
  /** The one resume template a free user has downloaded, if any. */
  freeTemplateId: string | null;
};

const FREE_DEFAULTS: Entitlements = {
  isPro: false,
  proExpiresAt: null,
  proDaysLeft: 0,
  scanCreditsRemaining: 0,
  interviewCreditsRemaining: 0,
  welcomeScanAvailable: true,
  freeTestAvailable: true,
  freeTemplateId: null,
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
    interviewCreditsRemaining: isPro ? row.interviewCreditsRemaining : 0,
    welcomeScanAvailable: !row.welcomeScanUsed,
    freeTestAvailable: !row.freeTestUsed,
    freeTemplateId: row.freeTemplateId,
  };
}

export async function isPro(userId: string): Promise<boolean> {
  return (await getEntitlements(userId)).isPro;
}
