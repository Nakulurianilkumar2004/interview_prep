import { z } from "zod";

export const jobApplicationStatusEnum = z.enum([
  "SAVED",
  "APPLIED",
  "OA",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
]);
export type JobApplicationStatus = z.infer<typeof jobApplicationStatusEnum>;

export const jobSourceEnum = z.enum(["ADZUNA", "JOOBLE", "ARBEITNOW", "REMOTIVE"]);

export const listFeedSchema = z.object({
  source: jobSourceEnum.optional(),
  remoteOnly: z.boolean().optional(),
  search: z.string().trim().max(100).optional(),
  limit: z.number().int().min(1).max(100).optional(),
});
export type ListFeedInput = z.infer<typeof listFeedSchema>;

export const saveApplicationSchema = z.object({
  jobPostingId: z.string().uuid(),
  status: jobApplicationStatusEnum.default("SAVED"),
  notes: z.string().trim().max(2000).optional(),
});
export type SaveApplicationInput = z.infer<typeof saveApplicationSchema>;

export const updateApplicationSchema = z
  .object({
    status: jobApplicationStatusEnum.optional(),
    notes: z.string().trim().max(2000).optional(),
  })
  .refine((v) => v.status !== undefined || v.notes !== undefined, {
    message: "Nothing to update",
  });
export type UpdateApplicationInput = z.infer<typeof updateApplicationSchema>;
