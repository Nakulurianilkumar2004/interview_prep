import { fetchJsonWithRetry } from "./http";
import { parseDate, type NormalizedJob } from "./types";

// Remotive (https://remotive.com/api/remote-jobs) — keyless public API of
// remote jobs. Only roles open to candidates in India/Asia/anywhere are kept.
type RemotiveJob = {
  id: number;
  url: string;
  title: string;
  company_name: string;
  category: string;
  job_type: string;
  publication_date: string;
  candidate_required_location: string;
  salary: string;
  description: string;
};

const LOCATION_OK = /worldwide|anywhere|india|asia/i;

export async function fetchRemotiveJobs(): Promise<NormalizedJob[]> {
  const data = await fetchJsonWithRetry<{ jobs: RemotiveJob[] }>(
    "https://remotive.com/api/remote-jobs?category=software-dev&limit=100",
  );

  return (data.jobs ?? [])
    .filter((j) => LOCATION_OK.test(j.candidate_required_location || "worldwide"))
    .map((j) => ({
      source: "REMOTIVE" as const,
      externalId: String(j.id),
      title: j.title,
      company: j.company_name || null,
      location: j.candidate_required_location || "Remote",
      remote: true,
      employmentType: j.job_type || null,
      category: j.category || null,
      salaryMin: null,
      salaryMax: null,
      url: j.url || null,
      description: j.description || null,
      datePosted: parseDate(j.publication_date),
      raw: j as unknown as Record<string, unknown>,
    }));
}
