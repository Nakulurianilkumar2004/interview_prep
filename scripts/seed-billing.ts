import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { plans } from "@/lib/db/schema";
import { PASSES } from "@/lib/billing/passes";

// Prepaid passes only — free is the absence of a pass, not a plan row.
export async function seedBilling() {
  await db
    .insert(plans)
    .values([...PASSES])
    .onConflictDoUpdate({
      target: plans.slug,
      set: {
        name: sql`excluded.name`,
        priceInPaise: sql`excluded.price_in_paise`,
        durationDays: sql`excluded.duration_days`,
        scanCredits: sql`excluded.scan_credits`,
        interviewCredits: sql`excluded.interview_credits`,
      },
    });
  console.log(`Seeded ${PASSES.length} passes`);
}
