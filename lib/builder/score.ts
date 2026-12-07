import { extractSkills } from "../ats/skills";
import { clampScore } from "../ats/score";
import type { ResumeData, ResumeDesign, SectionKey } from "./types";
import { SECTION_LABELS } from "./types";

// A deterministic, free ATS score for the resume being built. The layout part is
// guaranteed by the templates (single column, real text, standard headings), so
// the score mostly reflects what the student has actually written.

const ACTION_VERBS = new Set(
  `achieved administered analyzed architected automated bootstrapped built collaborated configured contributed created debugged delivered deployed designed developed devised drove enabled engineered enhanced established executed expanded fixed founded generated implemented improved increased integrated introduced launched led maintained managed migrated mentored modernized monitored optimized orchestrated organized owned partnered planned prototyped published reduced refactored released replaced researched resolved restructured scaled secured shipped simplified solved spearheaded streamlined strengthened supported tested trained transformed upgraded validated wrote`.split(/\s+/),
);
const WEAK_STARTS = /^(responsible for|worked on|helped|assisted|involved in|participated in|tasked with|duties included)\b/i;

export type BuilderCheck = {
  id: string;
  label: string;
  /** Points earned and available for this check. */
  earned: number;
  max: number;
  passed: boolean;
  detail: string;
  /** Shown as the fix when the check fails. */
  fix?: string;
  /** Section of the editor where the fix happens. */
  section?: SectionKey | "contact" | "job";
  skipped?: boolean;
};

export type BuilderScore = {
  score: number;
  checks: BuilderCheck[];
  wordCount: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  /** Every bullet that was looked at. */
  bulletCount: number;
};

const BULLET_WORDS_MAX = 28;

function visibleSections(design: Pick<ResumeDesign, "order" | "hidden">): SectionKey[] {
  return design.order.filter((k) => !design.hidden.includes(k));
}

function allBullets(data: ResumeData, design: Pick<ResumeDesign, "order" | "hidden">): string[] {
  const show = new Set(visibleSections(design));
  const out: string[] = [];
  if (show.has("projects")) for (const p of data.projects) if (p.name.trim()) out.push(...p.bullets);
  if (show.has("experience")) for (const e of data.experience) if (e.company.trim()) out.push(...e.bullets);
  return out.map((b) => b.trim()).filter(Boolean);
}

/** The text an ATS would extract from the generated PDF, in reading order. */
export function resumeToText(data: ResumeData, design: Pick<ResumeDesign, "order" | "hidden">): string {
  const c = data.contact;
  const lines: string[] = [c.name, [c.email, c.phone, c.location, c.linkedin, c.github].filter((x) => x.trim()).join(" | ")];

  const body: Record<SectionKey, () => string[]> = {
    summary: () => (data.summary.trim() ? [data.summary] : []),
    education: () =>
      data.education.filter((e) => e.school.trim()).flatMap((e) => [`${e.school} ${e.period}`, `${e.degree} ${e.score}`]),
    skills: () => data.skills.filter((s) => s.items.trim()).map((s) => `${s.label}: ${s.items}`),
    projects: () =>
      data.projects
        .filter((p) => p.name.trim())
        .flatMap((p) => [`${p.name} | ${p.tech} ${p.link}`, ...p.bullets.filter((b) => b.trim()).map((b) => `• ${b}`)]),
    experience: () =>
      data.experience
        .filter((e) => e.company.trim())
        .flatMap((e) => [`${e.company} ${e.period}`, e.role, ...e.bullets.filter((b) => b.trim()).map((b) => `• ${b}`)]),
    certifications: () => data.certifications.filter((x) => x.trim()).map((x) => `• ${x}`),
  };

  for (const key of visibleSections(design)) {
    const content = body[key]();
    if (content.length === 0) continue;
    lines.push(SECTION_LABELS[key].toUpperCase(), ...content);
  }
  return lines.filter((l) => l.trim()).join("\n");
}

export function scoreResume(data: ResumeData, design: Pick<ResumeDesign, "order" | "hidden">, jdText = ""): BuilderScore {
  const text = resumeToText(data, design);
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const c = data.contact;
  const show = new Set(visibleSections(design));
  const checks: BuilderCheck[] = [];

  // 1. Layout — guaranteed by the template, but only if the sections are not hidden away.
  checks.push({
    id: "layout",
    label: "ATS-safe layout",
    earned: 15,
    max: 15,
    passed: true,
    detail: "Single column, real selectable text, standard headings — parsed in the right order.",
  });

  // 2. Contact.
  const hasName = c.name.trim().length > 1;
  const hasEmail = /[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(c.email);
  const hasPhone = c.phone.replace(/\D/g, "").length >= 10;
  const contactMissing = [!hasName && "name", !hasEmail && "email", !hasPhone && "phone"].filter(Boolean) as string[];
  checks.push({
    id: "contact",
    label: "Contact details",
    earned: Math.round(15 * ((3 - contactMissing.length) / 3)),
    max: 15,
    passed: contactMissing.length === 0,
    detail: contactMissing.length === 0 ? "Name, email and phone are all there." : `Missing ${contactMissing.join(", ")}.`,
    fix: `Add your ${contactMissing.join(" and ")}.`,
    section: "contact",
  });

  const hasGithub = /github\.com\/[\w-]+/i.test(c.github);
  const hasLinkedin = /linkedin\.com\/in\/[\w-]+/i.test(c.linkedin);
  checks.push({
    id: "links",
    label: "LinkedIn & GitHub",
    earned: (hasGithub ? 2.5 : 0) + (hasLinkedin ? 2.5 : 0),
    max: 5,
    passed: hasGithub && hasLinkedin,
    detail: hasGithub && hasLinkedin ? "Both profile links are included." : `Missing ${[!hasGithub && "GitHub", !hasLinkedin && "LinkedIn"].filter(Boolean).join(" and ")} link.`,
    fix: "Add full links like linkedin.com/in/you and github.com/you.",
    section: "contact",
  });

  // 3. Sections with real content.
  const hasEducation = show.has("education") && data.education.some((e) => e.school.trim() && e.degree.trim());
  const hasSkills = show.has("skills") && data.skills.some((s) => s.items.trim());
  const hasWork =
    (show.has("projects") && data.projects.some((p) => p.name.trim())) ||
    (show.has("experience") && data.experience.some((e) => e.company.trim()));
  const sectionHits = [hasEducation, hasSkills, hasWork].filter(Boolean).length;
  const missingSections = [!hasEducation && "Education", !hasSkills && "Skills", !hasWork && "Projects or Experience"].filter(Boolean) as string[];
  checks.push({
    id: "sections",
    label: "Core sections filled",
    earned: Math.round(15 * (sectionHits / 3)),
    max: 15,
    passed: sectionHits === 3,
    detail: sectionHits === 3 ? "Education, skills and projects/experience are all present." : `Still missing: ${missingSections.join(", ")}.`,
    fix: `Fill in ${missingSections.join(" and ")} (and make sure the section is not hidden).`,
    section: !hasEducation ? "education" : !hasSkills ? "skills" : "projects",
  });

  // 4. Bullet quality.
  const bullets = allBullets(data, design);
  // A couple of strong bullets is not a resume: quality points scale up to 6 bullets.
  const volume = Math.min(1, bullets.length / 6);
  const thin = bullets.length > 0 && bullets.length < 6;
  const quantified = bullets.filter((b) => /\d/.test(b)).length;
  const quantShare = bullets.length ? quantified / bullets.length : 0;
  checks.push({
    id: "quantified",
    label: "Measurable results",
    earned: Math.round(Math.min(1, quantShare / 0.4) * 15 * volume),
    max: 15,
    passed: bullets.length > 0 && quantShare >= 0.4,
    detail:
      bullets.length === 0
        ? "Add project or experience bullets to show what you achieved."
        : `${quantified} of ${bullets.length} bullets include a number (aim for 40%+).${thin ? " Add more bullets (aim for 6+) to earn full points." : ""}`,
    fix: thin && quantShare >= 0.4 ? "Add more bullets — aim for at least 6 across your projects and experience." : "Add real numbers to your bullets: users, speed-ups, accuracy, team size, data volume. Only use figures that are true.",
    section: "projects",
  });

  const withVerb = bullets.filter((b) => {
    const first = b.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, "") ?? "";
    return ACTION_VERBS.has(first) && !WEAK_STARTS.test(b);
  }).length;
  const verbShare = bullets.length ? withVerb / bullets.length : 0;
  checks.push({
    id: "verbs",
    label: "Strong action verbs",
    earned: Math.round(Math.min(1, verbShare / 0.7) * 10 * volume),
    max: 10,
    passed: bullets.length > 0 && verbShare >= 0.7,
    detail:
      bullets.length === 0
        ? "Bullets should start with verbs like Built, Reduced, Designed."
        : `${withVerb} of ${bullets.length} bullets start with a strong action verb.`,
    fix: 'Start each bullet with a verb (Built, Reduced, Designed) — not "Worked on" or "Responsible for".',
    section: "projects",
  });

  const longBullets = bullets.filter((b) => b.split(/\s+/).length > BULLET_WORDS_MAX).length;
  checks.push({
    id: "bullet_length",
    label: "Concise bullets",
    earned: Math.round((longBullets === 0 ? 4 : 2) * volume),
    max: 4,
    passed: bullets.length > 0 && longBullets === 0,
    detail: longBullets === 0 ? "Every bullet is short enough to skim." : `${longBullets} bullet${longBullets > 1 ? "s run" : " runs"} over ${BULLET_WORDS_MAX} words.`,
    fix: `Split or trim bullets longer than ${BULLET_WORDS_MAX} words.`,
    section: "projects",
  });

  // 5. Length.
  const wordsOk = wordCount >= 250 && wordCount <= 650;
  checks.push({
    id: "length",
    label: "Right length (250–650 words)",
    earned: wordCount > 650 ? (wordCount <= 800 ? 8 : 4) : Math.round(Math.min(1, wordCount / 250) * 15),
    max: 15,
    passed: wordsOk,
    detail: wordsOk ? `${wordCount} words — about one page.` : wordCount < 250 ? `${wordCount} words — a bit thin.` : `${wordCount} words — likely spills past one page.`,
    fix: wordCount < 250 ? "Add another project or expand your bullets." : "Trim older or weaker content to keep it to one page.",
    section: "projects",
  });

  // 6. Keywords against the job description (optional, so it never penalises a student who has no JD yet).
  const jdSkills = extractSkills(jdText);
  const resumeSkills = new Set(extractSkills(text));
  const matchedKeywords = jdSkills.filter((s) => resumeSkills.has(s));
  const missingKeywords = jdSkills.filter((s) => !resumeSkills.has(s));
  const keywordApplicable = jdSkills.length > 0;
  const overlap = keywordApplicable ? matchedKeywords.length / jdSkills.length : 0;
  checks.push({
    id: "keywords",
    label: "Job-description keywords",
    earned: keywordApplicable ? Math.round(overlap * 10) : 0,
    max: 10,
    passed: keywordApplicable && overlap >= 0.5,
    skipped: !keywordApplicable,
    detail: !keywordApplicable
      ? "Paste a job description in the ATS tab to see how well you match it."
      : `${Math.round(overlap * 100)}% of the JD's hard skills appear (${matchedKeywords.length}/${jdSkills.length}).`,
    fix: `Where it is honestly true, work in: ${missingKeywords.slice(0, 6).join(", ")}.`,
    section: "skills",
  });

  // Scored out of 100 over the applicable checks, so having no JD never lowers the score.
  const applicable = checks.filter((k) => !k.skipped);
  const max = applicable.reduce((n, k) => n + k.max, 0);
  const earned = applicable.reduce((n, k) => n + k.earned, 0);

  return {
    score: clampScore((earned / max) * 100),
    checks,
    wordCount,
    matchedKeywords,
    missingKeywords,
    bulletCount: bullets.length,
  };
}
