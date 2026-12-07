import { z } from "zod";

export const RESERVED_USERNAMES = new Set([
  "admin", "api", "app", "about", "pricing", "terms", "privacy", "login", "logout",
  "dashboard", "settings", "u", "support", "help", "billing", "refund-policy", "www",
]);

const httpUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https?:\/\//i.test(v), "Must start with http:// or https://");

export const updateProfileSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9][a-z0-9_-]{2,29}$/, "3–30 characters: letters, numbers, - or _")
    .refine((v) => !RESERVED_USERNAMES.has(v), "That username is reserved"),
  isPublic: z.boolean(),
  showResume: z.boolean(),
  headline: z.string().trim().max(120),
  college: z.string().trim().max(120),
  githubUsername: z.string().trim().max(60).regex(/^[A-Za-z0-9-]*$/, "Letters, numbers and - only"),
  leetcodeUsername: z.string().trim().max(60).regex(/^[A-Za-z0-9_-]*$/, "Letters, numbers, - and _ only"),
  linkedinUrl: httpUrl,
});
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
