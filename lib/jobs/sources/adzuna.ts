import { fetchJsonWithRetry } from "./http";
import { looksRemote, parseDate, type NormalizedJob } from "./types";

// Adzuna India (https://developer.adzuna.com) — call-metered free tier. The
// 12-hour cron makes only a couple of calls per run, far under any budget.
const ADZUNA_API_URL = "https://api.adzuna.com/v1/api/jobs/in/search/1";

type AdzunaJob = {
  id: string;
  title: string;
  company: { display_name: string | null } | null;
  location: { display_name: string | null } | null;
  contract_time: string | null;
  category: { label: string | null } | null;
  salary_min: number | null;
  salary_max: number | null;
  redirect_url: string | null;
  description: string | null;
  created: string | null;
};

const SYNC_QUERIES = ["fresher software", "software intern"];

export async function fetchAdzunaJobs(): Promise<NormalizedJob[]> {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  if (!appId || !appKey) return [];

  const jobs: NormalizedJob[] = [];
  for (const what of SYNC_QUERIES) {
    const params = new URLSearchParams({
      app_id: appId,
      app_key: appKey,
      "content-type": "application/json",
      results_per_page: "50",
      what,
      max_days_old: "30",
    });
    const data = await fetchJsonWithRetry<{ results: AdzunaJob[] }>(
      `${ADZUNA_API_URL}?${params.toString()}`,
    );
    for (const j of data.results) {
      jobs.push({
        source: "ADZUNA",
        externalId: j.id,
        title: j.title,
        company: j.company?.display_name ?? null,
        location: j.location?.display_name ?? null,
        remote: looksRemote(j.title, j.description),
        employmentType: j.contract_time,
        category: j.category?.label ?? null,
        salaryMin: j.salary_min ? Math.round(j.salary_min) : null,
        salaryMax: j.salary_max ? Math.round(j.salary_max) : null,
        url: j.redirect_url,
        description: j.description,
        datePosted: parseDate(j.created),
        raw: j as unknown as Record<string, unknown>,
      });
    }
  }
  return jobs;
}
