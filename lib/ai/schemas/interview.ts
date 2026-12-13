import { z } from "zod";
import { MAIN_QUESTIONS } from "@/lib/interview/config";

// Lengths are trimmed rather than rejected: models often run slightly long, and
// rejecting would burn another request from the daily quota.
const text = (max: number) => z.string().trim().min(1).transform((s) => s.slice(0, max));
const list = z.array(text(300)).transform((a) => a.slice(0, 5));
const score = (max: number) => z.coerce.number().transform((n) => Math.min(max, Math.max(0, Math.round(n))));

// Only asked for on weak answers, to keep the report (the costliest call) short.
const betterAnswer = z.string().trim().nullish().transform((s) => s?.slice(0, 900) ?? "");

export const questionsSchema = z.object({
  questions: z
    .array(text(400))
    .min(MAIN_QUESTIONS)
    .transform((q) => q.slice(0, MAIN_QUESTIONS)),
});

export const followUpSchema = z.object({
  followUp: z
    .string()
    .trim()
    .nullish()
    .transform((s) => (s ? s.slice(0, 400) : null)),
});

export const interviewReportSchema = z.object({
  overallScore: score(100),
  summary: text(800),
  strengths: list,
  improvements: list,
  answers: z.array(z.object({ score: score(10), feedback: text(600), betterAnswer })),
});

export type InterviewReport = z.infer<typeof interviewReportSchema>;
