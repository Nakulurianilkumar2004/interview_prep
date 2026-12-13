import {
  SECTION_KEYS,
  type FontId,
  type ResumeDesign,
  type SectionKey,
  type SizeId,
  type SpacingId,
} from "./types";

// Every template is a single column of real, selectable text with standard
// section headings — that is what keeps an ATS parser happy. Templates differ
// only in typography and heading treatment, never in structure.
export type HeadingStyle =
  /** LaTeX-style: UPPERCASE title with a full-width rule underneath. */
  | "caps-rule"
  /** Bold title with a thin rule. */
  | "rule"
  /** UPPERCASE accent-coloured title, no rule. */
  | "plain"
  /** Accent bar to the left of the title. */
  | "accent-bar"
  /** Title on a soft tinted band. */
  | "tint"
  /** Title in white on a solid accent band. */
  | "band"
  /** Title followed by a thin line running to the margin (moderncv). */
  | "inline-rule"
  /** First letters in the accent colour, the rest dark, with a grey rule (Awesome-CV). */
  | "split-color"
  /** Title centred between two rules. */
  | "centered-lines"
  /** Serif small-caps title over a thin full-width rule (the classic LaTeX resume). */
  | "smallcaps-rule";

/** Where dates (and skill labels) sit relative to an entry. */
export type EntryLayout =
  /** Title left, dates right. */
  | "dates-right"
  /** Dates in a narrow left column, details to the right (moderncv). */
  | "dates-left"
  /** Title and role on one line, degree and score on one line (Harvard). */
  | "inline"
  /** Bold "•title" with italic dates, an italic sub-line under it (campus-style LaTeX). */
  | "marked";
export type SkillsLayout = "lines" | "grid" | "inline";

export type ResumeTemplate = {
  id: string;
  name: string;
  /** Short flavour line shown under the name in the gallery. */
  tag: string;
  description: string;
  /** Unused while every template can be previewed; see lib/billing/limits.ts. */
  free: boolean;
  font: FontId;
  accent: string;
  size: SizeId;
  spacing: SpacingId;
  headingStyle: HeadingStyle;
  nameAlign: "center" | "left";
  /** Name + contact sit on a solid accent band across the top. */
  headerBand?: boolean;
  /** Thick rule under the name block. */
  headerRule?: boolean;
  /** Name on the left, contact details stacked on the right. */
  split?: boolean;
  /** With `split`: the degree and college sit under the name. */
  splitSub?: boolean;
  nameCaps?: boolean;
  nameSpaced?: boolean;
  /** First word in the accent colour, the rest dark. */
  nameTwoTone?: boolean;
  /** Name size relative to the body text (default 2.3). */
  nameScale?: number;
  entry?: EntryLayout;
  skills?: SkillsLayout;
  bullet?: "•" | "–" | "›";
  /** Section titles sit in a narrow left margin, content to the right. */
  sideLabel?: boolean;
  /** Section order this template starts with (defaults to the General role preset). */
  defaultOrder?: SectionKey[];
};


export const RESUME_TEMPLATES: ResumeTemplate[] = [
  {
    id: "latex-classic",
    name: "LaTeX Classic",
    tag: "The recruiter favourite",
    description: "Serif, centred name, ruled capital headings — the familiar LaTeX look that parses perfectly.",
    free: true,
    font: "serif",
    accent: "#111827",
    size: "medium",
    spacing: "normal",
    headingStyle: "caps-rule",
    nameAlign: "center",
  },
  {
    id: "campus-classic",
    name: "Campus Classic",
    tag: "The 70+ ATS community favourite",
    description:
      "Compact serif with small-caps headings, bullet-marked entries and italic dates. Modelled on the popular \"70+ ATS rating\" LaTeX resume that students share on Overleaf.",
    free: true,
    font: "serif",
    accent: "#111827",
    size: "small",
    spacing: "tight",
    headingStyle: "smallcaps-rule",
    nameAlign: "left",
    split: true,
    splitSub: true,
    nameScale: 1.55,
    entry: "marked",
    skills: "lines",
    bullet: "–",
    defaultOrder: ["education", "projects", "experience", "skills", "certifications", "summary"],
  },
  {
    id: "modern-sans",
    name: "Modern Sans",
    tag: "Clean and current",
    description: "Left-aligned name, sans-serif body and coloured ruled headings.",
    free: true,
    font: "sans",
    accent: "#1d4ed8",
    size: "medium",
    spacing: "normal",
    headingStyle: "rule",
    nameAlign: "left",
  },
  {
    id: "academic",
    name: "Academic",
    tag: "Formal and traditional",
    description: "Serif throughout with understated rules — suits core engineering and research roles.",
    free: false,
    font: "serif",
    accent: "#7c2d12",
    size: "medium",
    spacing: "relaxed",
    headingStyle: "rule",
    nameAlign: "center",
  },
  {
    id: "compact",
    name: "Compact One-Pager",
    tag: "Fits more on a page",
    description: "Tighter spacing and smaller type so a full project list still fits on one page.",
    free: false,
    font: "sans",
    accent: "#0f766e",
    size: "small",
    spacing: "tight",
    headingStyle: "plain",
    nameAlign: "left",
  },
  {
    id: "developer",
    name: "Developer",
    tag: "Built for SDE roles",
    description: "Accent bar headings and a left-aligned header that put skills and projects first.",
    free: false,
    font: "sans",
    accent: "#4f46e5",
    size: "medium",
    spacing: "normal",
    headingStyle: "accent-bar",
    nameAlign: "left",
  },
  {
    id: "executive",
    name: "Executive",
    tag: "Confident and polished",
    description: "Serif name with a strong rule beneath it and tinted section bands.",
    free: false,
    font: "serif",
    accent: "#1e3a5f",
    size: "medium",
    spacing: "normal",
    headingStyle: "tint",
    nameAlign: "left",
    headerRule: true,
  },
  {
    id: "bold-header",
    name: "Bold Header",
    tag: "Makes a first impression",
    description: "A solid colour header band with your name and contact details, then clean headings.",
    free: false,
    font: "sans",
    accent: "#0f3d6b",
    size: "medium",
    spacing: "normal",
    headingStyle: "caps-rule",
    nameAlign: "left",
    headerBand: true,
  },
  {
    id: "minimal",
    name: "Minimal",
    tag: "Quiet and typographic",
    description: "No rules or boxes — just spacing and weight. Lets the content do the talking.",
    free: false,
    font: "sans",
    accent: "#374151",
    size: "medium",
    spacing: "relaxed",
    headingStyle: "plain",
    nameAlign: "center",
  },
  {
    id: "moderncv",
    name: "ModernCV",
    tag: "Dates in the margin",
    description: "A dates column on the left, details on the right and headings that run into a line — the moderncv look.",
    free: false,
    font: "sans",
    accent: "#2563eb",
    size: "medium",
    spacing: "normal",
    headingStyle: "inline-rule",
    nameAlign: "left",
    entry: "dates-left",
    skills: "grid",
  },
  {
    id: "split-header",
    name: "Split Header",
    tag: "Name left, contact right",
    description: "A big spaced-out name opposite stacked contact details, then compact accent headings — dense but airy.",
    free: false,
    font: "sans",
    accent: "#b91c1c",
    size: "small",
    spacing: "tight",
    headingStyle: "plain",
    nameAlign: "left",
    split: true,
    nameCaps: true,
    nameSpaced: true,
    nameScale: 2.5,
    bullet: "–",
    skills: "grid",
  },
  {
    id: "two-tone",
    name: "Two-Tone",
    tag: "Awesome-CV inspired",
    description: "Two-colour name and headings with the first letters picked out in your accent colour.",
    free: false,
    font: "sans",
    accent: "#0e7490",
    size: "medium",
    spacing: "normal",
    headingStyle: "split-color",
    nameAlign: "center",
    nameTwoTone: true,
    nameScale: 2.6,
    bullet: "›",
  },
  {
    id: "harvard",
    name: "Harvard",
    tag: "Traditional one-liners",
    description: "Serif with centred rules between headings and compact one-line entries — an academic classic.",
    free: false,
    font: "serif",
    accent: "#111827",
    size: "medium",
    spacing: "normal",
    headingStyle: "centered-lines",
    nameAlign: "center",
    nameCaps: true,
    nameSpaced: true,
    nameScale: 2.1,
    entry: "inline",
    skills: "inline",
  },
  {
    id: "swiss-margin",
    name: "Swiss Margin",
    tag: "Labels in the margin",
    description: "Section titles sit in a left margin with content aligned to the right — modernist and very scannable.",
    free: false,
    font: "sans",
    accent: "#111827",
    size: "medium",
    spacing: "normal",
    headingStyle: "plain",
    nameAlign: "left",
    nameScale: 2.2,
    sideLabel: true,
    skills: "lines",
  },
  {
    id: "terminal",
    name: "Terminal",
    tag: "For the developer crowd",
    description: "Monospace type with accent bars — the same plain text, a distinctly engineering feel.",
    free: false,
    font: "mono",
    accent: "#15803d",
    size: "medium",
    spacing: "normal",
    headingStyle: "accent-bar",
    nameAlign: "left",
    nameScale: 2,
    bullet: "›",
    skills: "grid",
  },
];

export const DEFAULT_TEMPLATE_ID = "latex-classic";

/** Old ids from the first version of the builder — saved resumes still open. */
const LEGACY_TEMPLATE_IDS: Record<string, { id: string; role: RolePresetId }> = {
  classic: { id: "latex-classic", role: "general" },
  "sde-fresher": { id: "developer", role: "sde" },
  "data-analyst": { id: "modern-sans", role: "data" },
  "core-engineering": { id: "academic", role: "core" },
  internship: { id: "compact", role: "intern" },
};

export function getTemplate(id: string): ResumeTemplate {
  const resolved = LEGACY_TEMPLATE_IDS[id]?.id ?? id;
  return RESUME_TEMPLATES.find((t) => t.id === resolved) ?? RESUME_TEMPLATES[0];
}

export function isTemplateId(id: string): boolean {
  return RESUME_TEMPLATES.some((t) => t.id === id);
}

export const ACCENT_SWATCHES = [
  { id: "#111827", label: "Ink" },
  { id: "#1d4ed8", label: "Blue" },
  { id: "#0f3d6b", label: "Navy" },
  { id: "#0f766e", label: "Teal" },
  { id: "#15803d", label: "Green" },
  { id: "#4f46e5", label: "Indigo" },
  { id: "#7c2d12", label: "Brown" },
  { id: "#be123c", label: "Crimson" },
] as const;

export type RolePresetId = "general" | "sde" | "data" | "core" | "intern";

export const ROLE_PRESETS: { id: RolePresetId; label: string; hint: string; order: SectionKey[] }[] = [
  { id: "general", label: "General", hint: "Summary first, then education and skills.", order: ["summary", "education", "skills", "projects", "experience", "certifications"] },
  { id: "sde", label: "Software engineer", hint: "Skills and projects lead — what tech recruiters scan for.", order: ["summary", "skills", "projects", "experience", "education", "certifications"] },
  { id: "data", label: "Data / analytics", hint: "A summary and tools first, then measurable projects.", order: ["summary", "skills", "projects", "experience", "education", "certifications"] },
  { id: "core", label: "Core engineering", hint: "Education and academic projects first, then internships.", order: ["education", "projects", "skills", "experience", "certifications", "summary"] },
  { id: "intern", label: "Internship / fresher", hint: "Education-led for first-time applicants with little or no work history.", order: ["education", "projects", "skills", "certifications", "experience", "summary"] },
];

export function rolePreset(id: RolePresetId) {
  return ROLE_PRESETS.find((r) => r.id === id) ?? ROLE_PRESETS[0];
}

/** Which role preset (if any) the given order matches exactly. */
export function matchRolePreset(order: SectionKey[]): RolePresetId | null {
  const key = order.join();
  return ROLE_PRESETS.find((r) => r.order.join() === key)?.id ?? null;
}

export function defaultDesign(templateId: string, role?: RolePresetId): ResumeDesign {
  const t = getTemplate(templateId);
  return {
    accent: t.accent,
    font: t.font,
    size: t.size,
    spacing: t.spacing,
    order: [...(role ? rolePreset(role).order : (t.defaultOrder ?? rolePreset("general").order))],
    hidden: [],
  };
}

/** Same design for the saved resume: legacy template ids keep the role order they used to have. */
export function designForLegacy(templateId: string): { templateId: string; design: ResumeDesign } {
  const legacy = LEGACY_TEMPLATE_IDS[templateId];
  if (!legacy) return { templateId: getTemplate(templateId).id, design: defaultDesign(templateId) };
  return { templateId: legacy.id, design: defaultDesign(legacy.id, legacy.role) };
}

/** Make any stored/untrusted design safe: valid keys only, each section exactly once. */
export function normalizeDesign(raw: Partial<ResumeDesign> | null | undefined, templateId: string): ResumeDesign {
  const base = defaultDesign(templateId);
  if (!raw) return base;
  const order = (raw.order ?? []).filter((k, i, a): k is SectionKey => SECTION_KEYS.includes(k) && a.indexOf(k) === i);
  for (const k of SECTION_KEYS) if (!order.includes(k)) order.push(k);
  return {
    accent: /^#[0-9a-f]{6}$/i.test(raw.accent ?? "") ? raw.accent! : base.accent,
    font: raw.font === "sans" || raw.font === "serif" || raw.font === "mono" ? raw.font : base.font,
    size: raw.size === "small" || raw.size === "medium" || raw.size === "large" ? raw.size : base.size,
    spacing: raw.spacing === "tight" || raw.spacing === "normal" || raw.spacing === "relaxed" ? raw.spacing : base.spacing,
    order,
    hidden: (raw.hidden ?? []).filter((k, i, a): k is SectionKey => SECTION_KEYS.includes(k) && a.indexOf(k) === i),
  };
}

/** Blend a #rrggbb colour toward white by `amount` (0 = same, 1 = white). */
export function tint(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(c + (255 - c) * amount);
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}
