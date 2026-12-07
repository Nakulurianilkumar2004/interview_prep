import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { jobPostings, jobApplications } from "@/lib/db/schema";
import { fetchAdzunaJobs } from "@/lib/jobs/sources/adzuna";
import { fetchJoobleJobs } from "@/lib/jobs/sources/jooble";
import { fetchArbeitnowJobs } from "@/lib/jobs/sources/arbeitnow";
import { fetchRemotiveJobs } from "@/lib/jobs/sources/remotive";
import type { JobSource, NormalizedJob } from "@/lib/jobs/sources/types";
import type { JobApplicationStatus, ListFeedInput } from "@/validators/jobs";

// ─────────────────────────────────────────────────────────────────────────
// Cron sync — the ONLY path that calls upstream APIs. Users read Postgres.
// ─────────────────────────────────────────────────────────────────────────

const PRUNE_AFTER_DAYS = 45;

const SOURCES: { source: JobSource; fetch: () => Promise<NormalizedJob[]> }[] = [
  { source: "ADZUNA", fetch: fetchAdzunaJobs },
  { source: "JOOBLE", fetch: fetchJoobleJobs },
  { source: "ARBEITNOW", fetch: fetchArbeitnowJobs },
  { source: "REMOTIVE", fetch: fetchRemotiveJobs },
];

export async function syncAllJobSources() {
  const summary: Record<string, { fetched: number; error?: string }> = {};

  for (const { source, fetch } of SOURCES) {
    try {
      const jobs = await fetch();
      // Chunked upserts keep each statement well under Neon's HTTP limits.
      for (let i = 0; i < jobs.length; i += 50) {
        const chunk = jobs.slice(i, i + 50);
        await db
          .insert(jobPostings)
          .values(
            chunk.map((j) => ({
              source: j.source,
              externalId: j.externalId,
              title: j.title.slice(0, 500),
              company: j.company,
              location: j.location,
              remote: j.remote,
              employmentType: j.employmentType,
              category: j.category,
              salaryMin: j.salaryMin,
              salaryMax: j.salaryMax,
              url: j.url,
              description: j.description,
              datePosted: j.datePosted,
              raw: j.raw,
              syncedAt: new Date(),
            })),
          )
          .onConflictDoUpdate({
            target: [jobPostings.source, jobPostings.externalId],
            set: {
              title: sql`excluded.title`,
              description: sql`excluded.description`,
              salaryMin: sql`excluded.salary_min`,
              salaryMax: sql`excluded.salary_max`,
              url: sql`excluded.url`,
              syncedAt: sql`excluded.synced_at`,
            },
          });
      }
      summary[source] = { fetched: jobs.length };
    } catch (err) {
      // A failing source never fails the whole sync run.
      summary[source] = { fetched: 0, error: err instanceof Error ? err.message : "unknown" };
    }
  }

  // Prune stale postings; saved kanban cards keep their own JD snapshot, and
  // applications cascade only when the posting row goes — so cards for saved
  // jobs are preserved by skipping postings that anyone saved.
  const cutoff = new Date(Date.now() - PRUNE_AFTER_DAYS * 24 * 60 * 60 * 1000);
  await db.execute(sql`
    DELETE FROM job_postings p
    WHERE COALESCE(p.date_posted, p.synced_at) < ${cutoff}
      AND NOT EXISTS (SELECT 1 FROM job_applications a WHERE a.job_posting_id = p.id)
  `);

  return summary;
}

// ─────────────────────────────────────────────────────────────────────────
// Feed (DB-first reads)
// ─────────────────────────────────────────────────────────────────────────

export async function listJobFeed(filters: ListFeedInput) {
  const conditions = [];
  if (filters.source) conditions.push(eq(jobPostings.source, filters.source));
  if (filters.remoteOnly) conditions.push(eq(jobPostings.remote, true));
  if (filters.search) {
    const term = `%${filters.search}%`;
    conditions.push(
      or(ilike(jobPostings.title, term), ilike(jobPostings.company, term)),
    );
  }

  return db
    .select()
    .from(jobPostings)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(sql`COALESCE(${jobPostings.datePosted}, ${jobPostings.syncedAt})`))
    .limit(filters.limit ?? 60);
}

export async function getJobPosting(id: string) {
  const [row] = await db.select().from(jobPostings).where(eq(jobPostings.id, id)).limit(1);
  return row ?? null;
}

// ─────────────────────────────────────────────────────────────────────────
// Kanban tracker
// ─────────────────────────────────────────────────────────────────────────

export async function saveApplication(
  userId: string,
  jobPostingId: string,
  status: JobApplicationStatus = "SAVED",
  notes?: string,
) {
  const posting = await getJobPosting(jobPostingId);
  if (!posting) throw new Error("Job posting not found");

  const [application] = await db
    .insert(jobApplications)
    .values({
      userId,
      jobPostingId,
      status,
      notes,
      // JD snapshot lives on the card so it survives feed pruning.
      jdText: posting.description,
      appliedAt: status === "APPLIED" ? new Date() : null,
    })
    .onConflictDoUpdate({
      target: [jobApplications.userId, jobApplications.jobPostingId],
      set: { status, notes: notes ?? sql`${jobApplications.notes}`, updatedAt: new Date() },
    })
    .returning();
  return application;
}

export async function updateApplication(
  userId: string,
  applicationId: string,
  patch: { status?: JobApplicationStatus; notes?: string },
) {
  const [existing] = await db
    .select()
    .from(jobApplications)
    .where(and(eq(jobApplications.id, applicationId), eq(jobApplications.userId, userId)))
    .limit(1);
  if (!existing) return null;

  const [updated] = await db
    .update(jobApplications)
    .set({
      ...(patch.status ? { status: patch.status } : {}),
      ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
      // appliedAt is set once, on the first transition into APPLIED — later
      // stage moves never reset it.
      ...(patch.status === "APPLIED" && !existing.appliedAt ? { appliedAt: new Date() } : {}),
      updatedAt: new Date(),
    })
    .where(eq(jobApplications.id, applicationId))
    .returning();
  return updated;
}

export async function listUserApplications(userId: string) {
  return db
    .select({
      application: jobApplications,
      posting: jobPostings,
    })
    .from(jobApplications)
    .innerJoin(jobPostings, eq(jobPostings.id, jobApplications.jobPostingId))
    .where(eq(jobApplications.userId, userId))
    .orderBy(desc(jobApplications.updatedAt));
}
