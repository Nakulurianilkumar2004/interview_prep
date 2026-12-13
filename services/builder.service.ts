import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { resumeDocuments, studentProfiles, users } from "@/lib/db/schema";
import { normalizeDesign } from "@/lib/builder/templates";
import { parseStoredResume, prefillResume } from "@/lib/builder/stored";
import type { ResumeData, ResumeDesign } from "@/lib/builder/types";
import type { SaveResumeInput } from "@/validators/builder";

export type ResumeDoc = {
  templateId: string;
  data: ResumeData;
  design: ResumeDesign;
  /** Nothing saved yet — the contact and education details came from the student's profile. */
  prefilled: boolean;
};

export async function getResumeDocument(userId: string): Promise<ResumeDoc> {
  const [row] = await db.select().from(resumeDocuments).where(eq(resumeDocuments.userId, userId)).limit(1);

  if (!row) {
    const [account] = await db
      .select({ name: users.name, email: users.email, profile: studentProfiles })
      .from(users)
      .leftJoin(studentProfiles, eq(studentProfiles.userId, users.id))
      .where(eq(users.id, userId))
      .limit(1);
    const base = parseStoredResume(null);
    return {
      ...base,
      data: prefillResume({ name: account?.name, email: account?.email, ...(account?.profile ?? {}) }),
      prefilled: true,
    };
  }

  return { ...parseStoredResume(row), prefilled: false };
}

export async function saveResumeDocument(userId: string, input: SaveResumeInput) {
  // Design settings live alongside the content so no schema change is needed.
  const stored = {
    ...input.data,
    design: normalizeDesign(input.design, input.templateId),
  } as unknown as Record<string, unknown>;

  await db
    .insert(resumeDocuments)
    .values({
      userId,
      templateId: input.templateId,
      data: stored,
    })
    .onConflictDoUpdate({
      target: resumeDocuments.userId,
      set: {
        templateId: input.templateId,
        data: stored,
        updatedAt: new Date(),
      },
    });
}
