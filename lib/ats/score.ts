// Presentation helpers for ATS scores — pure, shared by the UI and its tests.

export type ScoreTone = "destructive" | "warning" | "success";

export type ScoreBand = {
  key: "low" | "fair" | "good" | "excellent";
  label: string;
  tone: ScoreTone;
  /** One sentence telling the student what the number means. */
  summary: string;
};

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function scoreBand(score: number): ScoreBand {
  const s = clampScore(score);
  if (s >= 80) {
    return { key: "excellent", label: "Excellent", tone: "success", summary: "Very likely to pass keyword screening for this role." };
  }
  if (s >= 60) {
    return { key: "good", label: "Good", tone: "success", summary: "A solid match — a few fixes will make it stand out." };
  }
  if (s >= 40) {
    return { key: "fair", label: "Fair", tone: "warning", summary: "Some gaps — fix the red items below before applying." };
  }
  return { key: "low", label: "Needs work", tone: "destructive", summary: "An ATS is likely to filter this out — start with the fixes below." };
}

/** First meaningful line of a job description, used as its title in lists. */
export function jdTitle(jdText: string, max = 80): string {
  const line = jdText
    .split("\n")
    .map((l) => l.trim())
    .find((l) => l.length >= 3);
  if (!line) return "Job description";
  return line.length > max ? `${line.slice(0, max - 1)}…` : line;
}
