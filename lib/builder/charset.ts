import type { ResumeData } from "./types";

// The PDF uses the standard PDF fonts (Helvetica / Times / Courier), which only
// hold Western-European (Windows-1252) characters. Anything else — Devanagari,
// Telugu, emoji, many symbols — would print as blanks or boxes, and an ATS
// would read garbage. Warn instead of silently shipping a broken PDF.
const WIN1252_EXTRA = new Set("€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ");

function supported(ch: string): boolean {
  const c = ch.codePointAt(0)!;
  return c === 9 || c === 10 || (c >= 32 && c <= 126) || (c >= 160 && c <= 255) || WIN1252_EXTRA.has(ch);
}

function textsOf(d: ResumeData): string[] {
  return [
    ...Object.values(d.contact),
    d.summary,
    ...d.education.flatMap((e) => [e.school, e.degree, e.period, e.score]),
    ...d.skills.flatMap((s) => [s.label, s.items]),
    ...d.projects.flatMap((p) => [p.name, p.link, p.tech, ...p.bullets]),
    ...d.experience.flatMap((e) => [e.company, e.role, e.period, ...e.bullets]),
    ...d.certifications,
  ];
}

/** Distinct characters in the resume that the PDF fonts cannot draw. */
export function unsupportedCharacters(d: ResumeData): string[] {
  const found = new Set<string>();
  for (const t of textsOf(d)) for (const ch of t) if (!supported(ch)) found.add(ch);
  return [...found];
}

/** Common look-alikes students paste from Word, Docs and chat apps. */
const REPLACEMENTS: Record<string, string> = {
  "→": "->", "←": "<-", "⇒": "=>", "✓": "", "✔": "", "★": "", "●": "•", "▪": "•", "◦": "-", "−": "-", "‐": "-", "‑": "-", " ": " ", " ": " ", "​": "",
};

export function fixSymbols(text: string): string {
  return [...text].map((ch) => (ch in REPLACEMENTS ? REPLACEMENTS[ch] : ch)).join("");
}
