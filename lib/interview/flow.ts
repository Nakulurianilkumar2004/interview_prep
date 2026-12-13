import { FOLLOW_UP_AFTER, SHORT_ANSWER_WORDS } from "./config";
import type { ResumeData } from "@/lib/builder/types";

export type Turn = { question: string; answer: string | null; followUp: boolean };

export function canFollowUp(turns: Turn[], index: number): boolean {
  const turn = turns[index];
  // Never follow up a follow-up or a skipped answer.
  if (!turn || turn.followUp || !turn.answer) return false;
  const mainNumber = turns.slice(0, index + 1).filter((t) => !t.followUp).length;
  return FOLLOW_UP_AFTER.includes(mainNumber);
}

export function insertFollowUp(turns: Turn[], index: number, question: string): Turn[] {
  return [...turns.slice(0, index + 1), { question, answer: null, followUp: true }, ...turns.slice(index + 1)];
}

/** Resume text for the AI. Contact details are deliberately left out. */
export function resumeToText(r: ResumeData): string {
  const lines = [
    r.summary,
    ...r.education.map((e) => [e.degree, e.school, e.period, e.score].filter(Boolean).join(", ")),
    ...r.skills.filter((s) => s.items.trim()).map((s) => `${s.label}: ${s.items}`),
    ...r.projects.flatMap((p) => [[p.name, p.tech].filter(Boolean).join(" — "), ...p.bullets]),
    ...r.experience.flatMap((x) => [[x.role, x.company, x.period].filter(Boolean).join(", "), ...x.bullets]),
    ...r.certifications,
  ];
  return lines.map((l) => l.trim()).filter(Boolean).join("\n");
}

export const isShortAnswer = (answer: string) => answer.trim().split(/\s+/).length < SHORT_ANSWER_WORDS;

/**
 * Strips what identifies the student before resume text goes to the AI: email
 * addresses, links, phone numbers and their account name.
 */
export function redactContacts(text: string, name?: string | null): string {
  let out = text
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[email]")
    .replace(/(https?:\/\/|www\.)\S+/gi, "[link]")
    .replace(/\b(linkedin|github)\.com\/\S+/gi, "[link]")
    .replace(/\+?\d[\d ()-]{8,}\d/g, (m) => (m.replace(/\D/g, "").length >= 10 ? "[phone]" : m));
  for (const part of (name ?? "").split(/\s+/).filter((p) => p.length > 2)) {
    out = out.replace(new RegExp(`\\b${part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi"), "[name]");
  }
  return out;
}
