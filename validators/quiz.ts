import { z } from "zod";

export const submitQuizSchema = z.object({
  quizId: z.string().uuid(),
  attemptId: z.string().uuid(),
  answers: z
    .array(
      z.object({
        questionId: z.string().uuid(),
        selectedAnswer: z.string().max(500).nullable(),
      }),
    )
    .max(100),
});
export type SubmitQuizInput = z.infer<typeof submitQuizSchema>;
