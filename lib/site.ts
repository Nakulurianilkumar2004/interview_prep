// Single source of truth for product identity. The legal pages (required for
// Razorpay KYC) read from here — set the NEXT_PUBLIC_* values in the
// environment with your real business details before going live.
export const SITE = {
  name: "Student Career Platform",
  tagline: "ATS-ready resumes, daily placement prep, and a job tracker — built for Indian students.",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@your-domain.com",
  legalName: process.env.NEXT_PUBLIC_LEGAL_NAME || "[Your registered business name]",
  address: process.env.NEXT_PUBLIC_BUSINESS_ADDRESS || "[Your registered business address]",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
} as const;

export const LAST_UPDATED = "1 December 2026";
