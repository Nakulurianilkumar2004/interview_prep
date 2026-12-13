// Every free-plan and Pro limit lives here, so pricing changes happen in one
// place. No imports: client components and tests use this file too.

/** The one paid plan: a prepaid 30-day pass, never auto-renewed. */
export const PRO_PASS = {
  priceInPaise: 4900,
  durationDays: 30,
  scanCredits: 3,
  interviewCredits: 3,
} as const;

export const PRO_PRICE = `₹${PRO_PASS.priceInPaise / 100}`;

/** The DSA problems anyone can open. Pro opens the whole sheet. */
export const FREE_DSA_SLUGS: readonly string[] = [
  "two-sum",
  "contains-duplicate",
  "valid-anagram",
  "best-time-to-buy-and-sell-stock",
  "valid-parentheses",
];

export function canOpenProblem(slug: string, isPro: boolean): boolean {
  return isPro || FREE_DSA_SLUGS.includes(slug);
}

/**
 * Free users keep one resume template: the first one they download. Until
 * then any template is open to them.
 */
export function canDownloadTemplate(templateId: string, freeTemplateId: string | null, isPro: boolean): boolean {
  return isPro || freeTemplateId === null || freeTemplateId === templateId;
}
