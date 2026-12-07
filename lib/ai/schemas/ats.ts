import { z } from "zod";

export const atsAiReportSchema = z.object({
  atsScore: z.number().int().min(0).max(100),
  missingKeywords: z.array(z.string().max(60)).max(15),
  formattingRedFlags: z.array(z.string().max(300)).max(10),
  tailoredBullets: z
    .array(
      z.object({
        original: z.string().max(500).nullish(),
        rewritten: z.string().min(10).max(500),
      }),
    )
    .min(1)
    .max(5),
});

export type AtsAiReport = z.infer<typeof atsAiReportSchema>;
