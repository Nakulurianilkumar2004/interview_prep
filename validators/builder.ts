import { z } from "zod";
import { RESUME_TEMPLATES } from "@/lib/builder/templates";
import { LIMITS } from "@/lib/builder/limits";
import { SECTION_KEYS } from "@/lib/builder/types";

const short = z.string().max(LIMITS.short);
const bullets = z.array(z.string().max(LIMITS.bullet)).max(LIMITS.bullets);

export const resumeDataSchema = z.object({
  contact: z.object({
    name: short,
    email: short,
    phone: z.string().max(LIMITS.phone),
    location: short,
    linkedin: z.string().max(LIMITS.url),
    github: z.string().max(LIMITS.url),
  }),
  summary: z.string().max(LIMITS.summary),
  education: z
    .array(z.object({ school: short, degree: short, period: z.string().max(LIMITS.period), score: z.string().max(LIMITS.period) }))
    .max(LIMITS.education),
  skills: z.array(z.object({ label: z.string().max(LIMITS.skillLabel), items: z.string().max(LIMITS.skillItems) })).max(LIMITS.skillRows),
  projects: z
    .array(z.object({ name: short, link: z.string().max(LIMITS.url), tech: z.string().max(LIMITS.tech), bullets }))
    .max(LIMITS.projects),
  experience: z
    .array(z.object({ company: short, role: short, period: z.string().max(LIMITS.period), bullets }))
    .max(LIMITS.experience),
  certifications: z.array(z.string().max(LIMITS.certification)).max(LIMITS.certifications),
});

const sectionKey = z.enum(SECTION_KEYS);

export const resumeDesignSchema = z.object({
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  font: z.enum(["sans", "serif", "mono"]),
  size: z.enum(["small", "medium", "large"]),
  spacing: z.enum(["tight", "normal", "relaxed"]),
  order: z.array(sectionKey).max(SECTION_KEYS.length),
  hidden: z.array(sectionKey).max(SECTION_KEYS.length),
});

export const saveResumeSchema = z.object({
  templateId: z.enum(RESUME_TEMPLATES.map((t) => t.id) as [string, ...string[]]),
  data: resumeDataSchema,
  design: resumeDesignSchema.optional(),
});
export type SaveResumeInput = z.infer<typeof saveResumeSchema>;
