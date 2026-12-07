import { and, count, eq, gte, max } from "drizzle-orm";
import { db } from "@/lib/db";
import { dsaProgress, jobApplications, jobPostings } from "@/lib/db/schema";

const DAY_MS = 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** Problems solved/revised per day for the last `days` days, oldest first (IST days). */
export async function getDsaActivity(userId: string, days = 14): Promise<number[]> {
  const since = new Date(Date.now() - days * DAY_MS);
  const rows = await db
    .select({ solvedAt: dsaProgress.solvedAt })
    .from(dsaProgress)
    .where(and(eq(dsaProgress.userId, userId), gte(dsaProgress.solvedAt, since)));

  const today = Math.floor((Date.now() + IST_OFFSET_MS) / DAY_MS);
  const buckets = new Array<number>(days).fill(0);
  for (const row of rows) {
    if (!row.solvedAt) continue;
    const day = Math.floor((row.solvedAt.getTime() + IST_OFFSET_MS) / DAY_MS);
    const index = days - 1 - (today - day);
    if (index >= 0 && index < days) buckets[index]++;
  }
  return buckets;
}

/** How fresh the synced job feed is. */
export async function getJobFeedStatus() {
  const [row] = await db
    .select({ total: count(), latest: max(jobPostings.syncedAt) })
    .from(jobPostings);
  return { total: Number(row?.total ?? 0), latest: row?.latest ?? null };
}

export async function getTrackedApplicationsCount(userId: string) {
  const [row] = await db
    .select({ value: count() })
    .from(jobApplications)
    .where(eq(jobApplications.userId, userId));
  return Number(row?.value ?? 0);
}
