import type { Tone } from "@/lib/dashboard/tones";

export type Notice = {
  id: string;
  title: string;
  detail: string;
  href: string;
  tone: Tone;
};

type NoticeInput = {
  isPro: boolean;
  proDaysLeft: number;
  scanCreditsRemaining: number;
  welcomeScanAvailable: boolean;
  dueRevisions: number;
};

// Reminders are derived from the student's real state, so the bell never
// shows anything that isn't true.
export function buildNotices(s: NoticeInput): Notice[] {
  const notices: Notice[] = [];

  if (s.dueRevisions > 0) {
    notices.push({
      id: "revision",
      title: `${s.dueRevisions} problem${s.dueRevisions > 1 ? "s" : ""} due for revision`,
      detail: "Re-solve them to lock in what you learned.",
      href: "/dashboard/dsa",
      tone: "teal",
    });
  }
  if (!s.isPro && s.welcomeScanAvailable) {
    notices.push({
      id: "welcome-scan",
      title: "Your free AI resume scan is ready",
      detail: "Score your resume against a job description.",
      href: "/dashboard/ats",
      tone: "blue",
    });
  }
  if (s.isPro && s.proDaysLeft <= 7) {
    notices.push({
      id: "pass-expiring",
      title: `Your Pro pass ends in ${s.proDaysLeft} day${s.proDaysLeft === 1 ? "" : "s"}`,
      detail: "Buy another pass to keep Pro — days and scans stack.",
      href: "/dashboard/billing",
      tone: "orange",
    });
  }
  if (s.isPro && s.scanCreditsRemaining === 0) {
    notices.push({
      id: "no-scans",
      title: "You're out of AI scans",
      detail: "Extend your pass to scan more resumes.",
      href: "/dashboard/billing",
      tone: "rose",
    });
  }
  return notices;
}
