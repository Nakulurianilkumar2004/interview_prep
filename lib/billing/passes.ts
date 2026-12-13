import { RESUME_TEMPLATES } from "../builder/templates";
import { FREE_DSA_SLUGS, PRO_PASS } from "./limits";

// Catalog of purchasable passes. scripts/seed-billing.ts writes these to the
// plans table; the public /pricing page renders from here so marketing copy
// can never disagree with what checkout actually charges.
export const PASSES = [{ name: "Pro 1-Month Pass", slug: "pro-1m", ...PRO_PASS }] as const;

export const FREE_FEATURES = [
  `${FREE_DSA_SLUGS.length} DSA problems`,
  "1 AI ATS scan, plus the free quick check",
  `Preview all ${RESUME_TEMPLATES.length} resume templates, download 1`,
  "1 aptitude or company mock test",
];

export const PRO_FEATURES = [
  "The full DSA sheet",
  `${PRO_PASS.interviewCredits} AI mock interviews`,
  `${PRO_PASS.scanCredits} AI ATS scans with tailored STAR bullets`,
  `Download all ${RESUME_TEMPLATES.length} resume templates`,
  "Every aptitude test and company mock",
];
