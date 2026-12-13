import { inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { dsaProblems } from "@/lib/db/schema";

/** A company pack's problems, in the pack's order, with whether this student has solved each. */
export async function getPracticeProblems(userId: string, slugs: string[]) {
  const rows = await db
    .select({
      slug: dsaProblems.slug,
      title: dsaProblems.title,
      difficulty: dsaProblems.difficulty,
      // Written out in full: a bare column name would bind to the inner table.
      solved: sql<boolean>`exists (select 1 from dsa_progress p where p.problem_id = "dsa_problems"."id" and p.user_id = ${userId} and p.status in ('SOLVED', 'REVISION'))`,
    })
    .from(dsaProblems)
    .where(inArray(dsaProblems.slug, slugs));
  const bySlug = new Map(rows.map((r) => [r.slug, r]));
  return slugs.flatMap((s) => bySlug.get(s) ?? []);
}
