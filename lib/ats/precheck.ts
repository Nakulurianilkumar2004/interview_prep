import { extractSkills } from "./skills";

export type PrecheckItem = {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
  /** Not applicable (e.g. no JD yet) — shown neutral and left out of the score. */
  skipped?: boolean;
  /** How much a failure hurts; used to order the fix list. Absent on old saved scans. */
  impact?: "high" | "medium" | "low";
};

export type AtsPrecheck = {
  checks: PrecheckItem[];
  wordCount: number;
  /** Deterministic JD hard-skill overlap. */
  keywordOverlapPercent: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  /** How many recognizable hard skills the JD mentions (0 = no JD / none found). */
  jdSkillCount?: number;
  /** 0–100 composite of the local checks — never produced by the AI. */
  localScore: number;
};

// Each section accepts the headings students actually use.
const REQUIRED_SECTIONS: { name: string; patterns: RegExp }[] = [
  { name: "education", patterns: /education|academic|qualification/ },
  { name: "skills", patterns: /skills|technologies|tech stack|technical proficiency/ },
  { name: "projects", patterns: /projects?\b/ },
  { name: "experience", patterns: /experience|internship|work history|employment/ },
];

// Indian mobile numbers (with or without +91 / spaces / hyphen) or an international
// number with a "+" prefix. Year ranges like "2019 - 2023" must never count as a phone.
const YEAR_RANGE = /\b(?:19|20)\d{2}\s*[-–—]\s*(?:(?:19|20)\d{2}|present|current|now)\b/gi;
const PHONE =
  /(?:\+?\d{1,3}[\s-]?)?[6-9]\d{9}\b|(?:\+?\d{1,3}[\s-]?)?[6-9]\d{4}[\s-]\d{5}\b|\+\d{1,3}[\s-]?\d[\d\s-]{8,}\d/;
export function hasPhoneNumber(text: string): boolean {
  return PHONE.test(text.replace(YEAR_RANGE, " "));
}

// Deterministic, ₹0-cost pre-check. The AI deep report never overrides any
// of these results — it only adds the score, red flags, and rewritten bullets.
export function runPrecheck(resumeText: string, jdText: string): AtsPrecheck {
  const text = resumeText.toLowerCase();
  const lines = resumeText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const wordCount = resumeText.trim().split(/\s+/).filter(Boolean).length;

  const checks: PrecheckItem[] = [];

  // 1. Selectable text integrity (parse-pdf already 422s on near-empty text;
  // this catches thin extractions that still slipped through).
  const integrityOk = wordCount >= 80;
  checks.push({
    id: "selectable_text",
    label: "Selectable text",
    passed: integrityOk,
    impact: "high",
    detail: integrityOk
      ? "Text extracts cleanly — not a scanned image."
      : "Very little text extracted. If this is a scanned or image-based PDF, rebuild it as a text PDF.",
  });

  // 2. Single-column reading order heuristic: multi-column PDFs extract with
  // large repeated gaps mid-line or many short interleaved lines.
  const gappyLines = lines.filter((l) => /\S {4,}\S/.test(l)).length;
  const singleColumn = lines.length === 0 || gappyLines / lines.length < 0.15;
  checks.push({
    id: "single_column",
    label: "Single-column layout",
    passed: singleColumn,
    impact: "high",
    detail: singleColumn
      ? "Reading order looks linear — ATS-friendly."
      : "Text extracts with column-like gaps. Multi-column resumes often scramble in ATS parsers.",
  });

  // 3. Section headers.
  const missingSections = REQUIRED_SECTIONS.filter((s) => !s.patterns.test(text)).map((s) => s.name);
  checks.push({
    id: "sections",
    label: "Core sections",
    passed: missingSections.length === 0,
    impact: "medium",
    detail:
      missingSections.length === 0
        ? "Education, Skills, Projects and Experience all present."
        : `Missing section header${missingSections.length > 1 ? "s" : ""}: ${missingSections.join(", ")}.`,
  });

  // 4. Word count 350–650.
  const wordsOk = wordCount >= 350 && wordCount <= 650;
  checks.push({
    id: "word_count",
    label: "Word count (350–650)",
    passed: wordsOk,
    impact: "low",
    detail: wordsOk
      ? `${wordCount} words — right in the recruiter sweet spot.`
      : wordCount < 350
        ? `${wordCount} words — too thin; aim for 350–650 by expanding project/impact bullets.`
        : `${wordCount} words — too long; trim to 350–650 for a one-page fresher resume.`,
  });

  // 5. Contact + profile links.
  const hasEmail = /[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(resumeText);
  const hasPhone = hasPhoneNumber(resumeText);
  const hasGithub = /github\.com\/[\w-]+/i.test(resumeText);
  const hasLinkedin = /linkedin\.com\/in\/[\w-]+/i.test(resumeText);
  checks.push({
    id: "contact",
    label: "Contact details",
    passed: hasEmail && hasPhone,
    impact: "medium",
    detail:
      hasEmail && hasPhone
        ? "Email and phone found."
        : `Missing ${[!hasEmail && "email", !hasPhone && "phone"].filter(Boolean).join(" and ")}.`,
  });
  checks.push({
    id: "links",
    label: "GitHub & LinkedIn links",
    passed: hasGithub && hasLinkedin,
    impact: "low",
    detail:
      hasGithub && hasLinkedin
        ? "Both profile links found."
        : `Missing ${[!hasGithub && "GitHub", !hasLinkedin && "LinkedIn"].filter(Boolean).join(" and ")} link.`,
  });

  // 6. Deterministic hard-skill overlap vs the JD.
  const jdSkills = extractSkills(jdText);
  const resumeSkills = new Set(extractSkills(resumeText));
  const matchedKeywords = jdSkills.filter((s) => resumeSkills.has(s));
  const missingKeywords = jdSkills.filter((s) => !resumeSkills.has(s));
  const keywordOverlapPercent =
    jdSkills.length > 0 ? Math.round((matchedKeywords.length / jdSkills.length) * 100) : 0;
  const keywordApplicable = jdSkills.length > 0;
  checks.push({
    id: "keyword_overlap",
    label: "JD keyword match",
    passed: keywordApplicable && keywordOverlapPercent >= 50,
    skipped: !keywordApplicable,
    impact: "high",
    detail: !keywordApplicable
      ? jdText.trim().length === 0
        ? "Add a job description to see how well your skills match it."
        : "No recognizable hard skills found in this JD, so the keyword match is not scored."
      : `${keywordOverlapPercent}% of the JD's hard skills appear in your resume (${matchedKeywords.length}/${jdSkills.length}).`,
  });

  // Format checks are 60% of the score and keyword match 40%. With no scorable
  // JD the format checks carry all of it, so a missing JD never drags the score down.
  const formatChecks = checks.filter((c) => c.id !== "keyword_overlap");
  const formatShare = formatChecks.filter((c) => c.passed).length / formatChecks.length;
  const localScore = keywordApplicable
    ? Math.round(formatShare * 60 + (keywordOverlapPercent / 100) * 40)
    : Math.round(formatShare * 100);

  return {
    checks,
    wordCount,
    keywordOverlapPercent,
    matchedKeywords,
    missingKeywords,
    jdSkillCount: jdSkills.length,
    localScore,
  };
}
