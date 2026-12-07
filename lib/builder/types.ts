export type ResumeData = {
  contact: {
    name: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    github: string;
  };
  summary: string;
  education: { school: string; degree: string; period: string; score: string }[];
  skills: { label: string; items: string }[];
  projects: { name: string; link: string; tech: string; bullets: string[] }[];
  experience: { company: string; role: string; period: string; bullets: string[] }[];
  certifications: string[];
};

export const EMPTY_RESUME: ResumeData = {
  contact: { name: "", email: "", phone: "", location: "", linkedin: "", github: "" },
  summary: "",
  education: [{ school: "", degree: "", period: "", score: "" }],
  skills: [{ label: "Languages", items: "" }],
  projects: [{ name: "", link: "", tech: "", bullets: [""] }],
  experience: [],
  certifications: [],
};

export const SECTION_KEYS = [
  "summary",
  "education",
  "skills",
  "projects",
  "experience",
  "certifications",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

export const SECTION_LABELS: Record<SectionKey, string> = {
  summary: "Summary",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  experience: "Experience",
  certifications: "Certifications",
};

export type FontId = "sans" | "serif" | "mono";
export type SizeId = "small" | "medium" | "large";
export type SpacingId = "tight" | "normal" | "relaxed";

/** Everything a student can tweak about how the resume looks — never affects the content. */
export type ResumeDesign = {
  accent: string;
  font: FontId;
  size: SizeId;
  spacing: SpacingId;
  /** Order sections appear in. */
  order: SectionKey[];
  /** Sections left out of the PDF (their content is kept). */
  hidden: SectionKey[];
};
