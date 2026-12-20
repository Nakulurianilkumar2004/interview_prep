import { and, count, eq, gte } from "drizzle-orm";
import { db } from "@/lib/db";
import { aiUsage } from "@/lib/db/schema";

// Flat anti-runaway ceiling, independent of monetization. Paid limiting
// lives entirely in lib/billing/credits.ts (pass credits + monthly free scans);
// this only stops a stuck client or abuse loop from hammering the provider.
const ABUSE_DAILY_CAP = 40;

export class AiLimitExceededError extends Error {
  constructor(public readonly limit: number) {
    super(`Daily AI request ceiling of ${limit} reached. Try again tomorrow.`);
    this.name = "AiLimitExceededError";
  }
}

function startOfToday(): Date {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

// No cron/reset job needed: the limit is derived by counting today's rows on
// every check, rather than maintaining and periodically resetting a counter.
export async function assertWithinAiAbuseGuard(userId: string): Promise<void> {
  const [row] = await db
    .select({ value: count() })
    .from(aiUsage)
    .where(and(eq(aiUsage.userId, userId), gte(aiUsage.createdAt, startOfToday())));

  const usedToday = Number(row?.value ?? 0);
  if (usedToday >= ABUSE_DAILY_CAP) {
    throw new AiLimitExceededError(ABUSE_DAILY_CAP);
  }
}
