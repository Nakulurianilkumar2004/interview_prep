import { fetchJsonWithRetry } from "./http";
import { type NormalizedJob } from "./types";

// Arbeitnow (https://www.arbeitnow.com/api/job-board-api) — keyless public
// API, mostly European postings; only remote-friendly ones are useful to
// Indian students, so non-remote rows are skipped at the source.
type ArbeitnowJob = {
  slug: string;
  company_name: string;
  title: string;
  description: string;
  remote: boolean;
  url: string;
  tags: string[];
  job_types: string[];
  location: string;
  created_at: number; // unix seconds
};

export async function fetchArbeitnowJobs(): Promise<NormalizedJob[]> {
  const data = await fetchJsonWithRetry<{ data: ArbeitnowJob[] }>(
    "https://www.arbeitnow.com/api/job-board-api",
  );

  return (data.data ?? [])
    .filter((j) => j.remote)
    .map((j) => ({
      source: "ARBEITNOW" as const,
      externalId: j.slug,
      title: j.title,
      company: j.company_name || null,
      location: j.location || null,
      remote: true,
      employmentType: j.job_types?.[0] ?? null,
      category: j.tags?.[0] ?? null,
      salaryMin: null,
      salaryMax: null,
      url: j.url || null,
      description: j.description || null,
      datePosted: j.created_at ? new Date(j.created_at * 1000) : null,
      raw: j as unknown as Record<string, unknown>,
    }));
}
