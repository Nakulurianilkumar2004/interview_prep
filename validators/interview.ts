import { z } from "zod";
import { COMPANY_IDS } from "@/lib/prep/companies";
import { DIFFICULTIES, INTERVIEW_ROLES, INTERVIEW_TYPES, MAX_ANSWER_CHARS, MAX_RESUME_CHARS, MIN_RESUME_CHARS } from "@/lib/interview/config";

const keys = <T extends object>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];

export const startInterviewSchema = z.object({
  type: z.enum(keys(INTERVIEW_TYPES)),
  role: z.enum(keys(INTERVIEW_ROLES)),
  difficulty: z.enum(keys(DIFFICULTIES)),
  company: z.enum(COMPANY_IDS).optional(),
  // Text of an uploaded PDF. Left out, the saved Resume Builder resume is used.
  resumeText: z
    .string()
    .trim()
    .min(MIN_RESUME_CHARS, "That resume has too little text to ask questions about")
    .max(MAX_RESUME_CHARS, "That resume is too long")
    .optional(),
});

export const answerSchema = z.object({
  index: z.number().int().min(0).max(20),
  // Empty means the candidate skipped the question.
  answer: z.string().trim().max(MAX_ANSWER_CHARS, "Keep your answer under 2000 characters"),
});

export type StartInterviewInput = z.infer<typeof startInterviewSchema>;
export type AnswerInput = z.infer<typeof answerSchema>;
