import { designForLegacy, isTemplateId, normalizeDesign } from "./templates";
import { EMPTY_RESUME, type ResumeData, type ResumeDesign } from "./types";

type Row = { templateId: string; data: Record<string, unknown> } | null | undefined;

/**
 * Turn what is stored in the database into a safe, complete resume. The design
 * settings live inside the same JSON column as the content (so no migration was
 * needed); resumes saved before the redesign have no design and an old template id.
 */
export function parseStoredResume(row: Row): { templateId: string; data: ResumeData; design: ResumeDesign } {
  if (!row) return { templateId: designForLegacy("latex-classic").templateId, data: EMPTY_RESUME, design: designForLegacy("latex-classic").design };

  const { design: stored, ...content } = (row.data ?? {}) as Partial<ResumeData> & { design?: Partial<ResumeDesign> };
  const data: ResumeData = {
    ...EMPTY_RESUME,
    ...content,
    contact: { ...EMPTY_RESUME.contact, ...(content.contact ?? {}) },
    education: Array.isArray(content.education) ? content.education : EMPTY_RESUME.education,
    skills: Array.isArray(content.skills) ? content.skills : EMPTY_RESUME.skills,
    projects: Array.isArray(content.projects) ? content.projects : EMPTY_RESUME.projects,
    experience: Array.isArray(content.experience) ? content.experience : [],
    certifications: Array.isArray(content.certifications) ? content.certifications : [],
  };

  if (!isTemplateId(row.templateId) || !stored) {
    const legacy = designForLegacy(row.templateId);
    return { templateId: legacy.templateId, data, design: stored ? normalizeDesign(stored, legacy.templateId) : legacy.design };
  }
  return { templateId: row.templateId, data, design: normalizeDesign(stored, row.templateId) };
}

type Profile = {
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  college?: string | null;
  degree?: string | null;
  graduationYear?: number | null;
  githubUsername?: string | null;
  linkedinUrl?: string | null;
};

/** A first-time student should not retype what we already know from their profile. */
export function prefillResume(p: Profile): ResumeData {
  const r: ResumeData = structuredClone(EMPTY_RESUME);
  r.contact.name = (p.name ?? "").trim();
  r.contact.email = (p.email ?? "").trim();
  r.contact.phone = (p.phone ?? "").trim();
  r.contact.location = (p.location ?? "").trim();
  const gh = (p.githubUsername ?? "").trim().replace(/^@/, "");
  r.contact.github = gh ? `github.com/${gh}` : "";
  r.contact.linkedin = (p.linkedinUrl ?? "").trim().replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
  r.education = [
    {
      school: (p.college ?? "").trim(),
      degree: (p.degree ?? "").trim(),
      period: p.graduationYear ? `Expected ${p.graduationYear}` : "",
      score: "",
    },
  ];
  return r;
}
