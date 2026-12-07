import type { AtsPrecheck } from "@/lib/ats/precheck";
import type { AtsAiReport } from "@/lib/ai/schemas/ats";

export type { AtsPrecheck, AtsAiReport };

export type HistoryItem = {
  id: string;
  createdAt: string;
  creditSource: string;
  atsScore: number | null;
  keywordOverlapPercent: number;
  jdTitle: string;
  jdPreview: string;
};

export type Entitlements = {
  isPro: boolean;
  scanCreditsRemaining: number;
  welcomeScanAvailable: boolean;
  proDaysLeft: number;
};

/** How the deep report is paid for right now. */
export type ScanAccess =
  | { kind: "pro"; left: number }
  | { kind: "welcome" }
  | { kind: "none" };

export function scanAccess(creditsLeft: number, welcomeLeft: boolean, isPro: boolean): ScanAccess {
  if (isPro && creditsLeft > 0) return { kind: "pro", left: creditsLeft };
  if (welcomeLeft) return { kind: "welcome" };
  return { kind: "none" };
}
