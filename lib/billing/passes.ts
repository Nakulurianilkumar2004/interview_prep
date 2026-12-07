// Catalog of purchasable passes. scripts/seed-billing.ts writes these to the
// plans table; the public /pricing page renders from here so marketing copy
// can never disagree with what checkout actually charges.
export const PASSES = [
  {
    name: "Pro 1-Month Pass",
    slug: "pro-1m",
    priceInPaise: 7900,
    durationDays: 30,
    scanCredits: 40,
  },
  {
    name: "Pro 3-Month Semester Pass",
    slug: "pro-3m",
    priceInPaise: 19900,
    durationDays: 90,
    scanCredits: 120,
  },
] as const;

export const FREE_FEATURES = [
  "1 lifetime welcome AI ATS scan",
  "Unlimited free local ATS pre-check",
  "Live fresher job feed + kanban tracker",
  "2 timed quizzes per day (score only)",
  "DSA 150 sheet with spaced revision",
  "1 classic ATS resume template",
  "Core cold-email & referral templates",
  "CGPA eligibility calculator",
  "Public proof-of-prep portfolio",
];

export const PRO_FEATURES = [
  "AI deep report: 40 or 120 scans per pass",
  "JD-tailored STAR bullets with anti-fabrication guardrails",
  "Unlimited quizzes with step-by-step explanations",
  "12 extra resume templates with full colour, font and section-order control",
  "Company-specific HR & referral pack, all 50 STAR scripts",
  "Passes stack — buy again to extend, nothing is lost",
];
