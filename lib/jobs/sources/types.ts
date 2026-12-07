export type JobSource = "ADZUNA" | "JOOBLE" | "ARBEITNOW" | "REMOTIVE";

export type NormalizedJob = {
  source: JobSource;
  externalId: string;
  title: string;
  company: string | null;
  location: string | null;
  remote: boolean | null;
  employmentType: string | null;
  category: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  url: string | null;
  description: string | null;
  datePosted: Date | null;
  raw: Record<string, unknown>;
};

// Best-effort heuristic shared by all sources — never an authoritative flag.
export function looksRemote(...texts: (string | null | undefined)[]): boolean {
  return texts.some((t) => t && /\bremote\b|work from home|\bwfh\b/i.test(t));
}

export function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}
