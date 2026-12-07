// One source of truth for how much each field may hold. The save API enforces
// these and the editor stops typing at the same numbers, so a student can never
// build a resume the server then refuses to store.
export const LIMITS = {
  short: 200,
  phone: 40,
  url: 300,
  summary: 800,
  period: 60,
  tech: 200,
  skillLabel: 60,
  skillItems: 400,
  bullet: 400,
  bullets: 8,
  education: 5,
  skillRows: 8,
  projects: 6,
  experience: 6,
  certifications: 10,
  certification: 200,
} as const;

/** The resume document must stay well below this when serialised. */
export const MAX_BODY_BYTES = 100_000;
