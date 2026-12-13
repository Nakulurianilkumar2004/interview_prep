import { z } from "zod";
import { registerSchema } from "@/validators/auth";

const optionalText = (max: number) =>
  z.string().trim().max(max, `Keep it under ${max} characters`).transform((v) => v || null);

export const profileSchema = z.object({
  name: registerSchema.shape.name,
  phone: optionalText(32),
  college: optionalText(255),
  degree: optionalText(255),
  graduationYear: z.number().int().min(1980).max(2040).nullable(),
});

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password").max(200),
    newPassword: registerSchema.shape.password,
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    message: "The new password must be different from the current one",
    path: ["newPassword"],
  });

export type ProfileInput = z.infer<typeof profileSchema>;
