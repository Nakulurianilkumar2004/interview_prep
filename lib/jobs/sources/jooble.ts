import { fetchJsonWithRetry } from "./http";
import { looksRemote, parseDate, type NormalizedJob } from "./types";

// Jooble (https://jooble.org/api/about) — free key, POST search API.
type JoobleJob = {
  id: number | string;
  title: string;
  location: string;
  snippet: string;
  salary: string;
  source: string;
  type: string;
  link: string;
  company: string;
  updated: string;
};

export async function fetchJoobleJobs(): Promise<NormalizedJob[]> {
  const key = process.env.JOOBLE_API_KEY;
  if (!key) return [];

  const data = await fetchJsonWithRetry<{ jobs: JoobleJob[] }>(`https://jooble.org/api/${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keywords: "fresher software developer intern", location: "India" }),
  });

  return (data.jobs ?? []).map((j) => ({
    source: "JOOBLE" as const,
    externalId: String(j.id),
    title: j.title,
    company: j.company || null,
    location: j.location || null,
    remote: looksRemote(j.title, j.snippet, j.location),
    employmentType: j.type || null,
    category: null,
    salaryMin: null,
    salaryMax: null,
    url: j.link || null,
    description: j.snippet || null,
    datePosted: parseDate(j.updated),
    raw: j as unknown as Record<string, unknown>,
  }));
}
