import { z } from "zod";

export const runAtsScanSchema = z.object({
  resumeText: z
    .string()
    .trim()
    .min(50, "Resume text is too short — upload or paste your full resume")
    .max(20_000, "Resume text is too long"),
  jdText: z
    .string()
    .trim()
    .min(50, "Paste the full job description (at least 50 characters)")
    .max(12_000, "Job description is too long"),
});

export type RunAtsScanInput = z.infer<typeof runAtsScanSchema>;
