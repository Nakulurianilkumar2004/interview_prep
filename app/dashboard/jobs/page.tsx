import { after } from "next/server";
import { listJobFeed } from "@/services/jobs.service";
import { refreshJobFeedIfStale } from "@/services/job-sync-scheduler";
import { listFeedSchema } from "@/validators/jobs";
import { JobFeed } from "@/components/jobs/job-feed";

export const metadata = { title: "Job Feed" };

export default async function JobsPage({ searchParams }: PageProps<"/dashboard/jobs">) {
  const params = await searchParams;
  const parsed = listFeedSchema.safeParse({
    source: typeof params.source === "string" ? params.source : undefined,
    remoteOnly: params.remote === "1" ? true : undefined,
    search: typeof params.q === "string" ? params.q : undefined,
  });
  const filters = parsed.success ? parsed.data : {};

  const postings = await listJobFeed(filters);

  // If the feed is more than 12 hours old, refresh it after this response is sent.
  after(refreshJobFeedIfStale);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Off-campus & fresher job feed</h1>
        <p className="text-sm text-muted-foreground">
          Synced every 12 hours from Adzuna India, Jooble, Arbeitnow and Remotive. Save a role to
          your kanban or check your ATS match in one click.
        </p>
      </div>
      <JobFeed
        postings={postings.map((p) => ({
          id: p.id,
          source: p.source,
          title: p.title,
          company: p.company,
          location: p.location,
          remote: p.remote,
          salaryMin: p.salaryMin,
          salaryMax: p.salaryMax,
          url: p.url,
          datePosted: (p.datePosted ?? p.syncedAt).toISOString(),
          hasDescription: Boolean(p.description),
        }))}
        activeFilters={{
          source: filters.source ?? null,
          remoteOnly: Boolean(filters.remoteOnly),
          search: filters.search ?? "",
        }}
      />
    </div>
  );
}
