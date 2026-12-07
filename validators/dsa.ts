import { z } from "zod";
import { LANGUAGE_IDS } from "@/lib/dsa/languages";

export const updateProgressSchema = z
  .object({
    problemId: z.string().uuid(),
    status: z.enum(["NOT_STARTED", "SOLVED", "REVISION"]).optional(),
    revisionInterval: z.enum(["D3", "D7", "D15"]).optional(),
    notes: z.string().max(4000).optional(),
  })
  .refine((v) => v.status !== undefined || v.notes !== undefined, {
    message: "Nothing to update",
  });
export type UpdateProgressInput = z.infer<typeof updateProgressSchema>;

const code = z.string().min(1, "Code cannot be empty").max(20_000, "Code is too long");

// JavaScript / Python run in the student's own browser; the browser reports
// what each test case printed and the server grades it against the expected
// outputs, which are never sent to the client for hidden cases.
export const submitClientResultsSchema = z.object({
  problemId: z.string().uuid(),
  language: z.enum(LANGUAGE_IDS),
  code,
  results: z
    .array(
      z.object({
        testCaseId: z.string().uuid(),
        // Generous: some problems legitimately print 10k+ characters (a 1500-element array).
        stdout: z.string().max(100_000),
        error: z.string().max(2_000).optional(),
        timedOut: z.boolean().optional(),
        runtimeMs: z.number().min(0).max(120_000).optional(),
      }),
    )
    .min(1)
    .max(50),
});

export type SubmitClientResultsInput = z.infer<typeof submitClientResultsSchema>;
