import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { resumeDocuments, studentProfiles, users } from "@/lib/db/schema";
import { isPro } from "@/lib/billing/entitlements";
import { DEFAULT_TEMPLATE_ID, defaultDesign, getTemplate, normalizeDesign } from "@/lib/builder/templates";
import { parseStoredResume, prefillResume } from "@/lib/builder/stored";
import type { ResumeData, ResumeDesign } from "@/lib/builder/types";
import type { SaveResumeInput } from "@/validators/builder";

export class TemplateLockedError extends Error {
  constructor() {
    super("This template is part of Pro. Pick the Classic template or get a Pro pass.");
    this.name = "TemplateLockedError";
  }
}

export type ResumeDoc = {
  templateId: string;
  data: ResumeData;
  design: ResumeDesign;
  /** Nothing saved yet — the contact and education details came from the student's profile. */
  prefilled: boolean;
  /** The saved template needs Pro and the pass has ended; a free one was loaded in its place. */
  lockedTemplate: string | null;
};

export async function getResumeDocument(userId: string): Promise<ResumeDoc> {
  const [[row], pro] = await Promise.all([
    db.select().from(resumeDocuments).where(eq(resumeDocuments.userId, userId)).limit(1),
    isPro(userId),
  ]);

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
      lockedTemplate: null,
    };
  }

  const doc = parseStoredResume(row);
  if (!pro && !getTemplate(doc.templateId).free) {
    // Keep their content, section order and hidden sections; only the look falls back.
    const free = defaultDesign(DEFAULT_TEMPLATE_ID);
    return {
      ...doc,
      templateId: DEFAULT_TEMPLATE_ID,
      design: { ...free, order: doc.design.order, hidden: doc.design.hidden },
      prefilled: false,
      lockedTemplate: doc.templateId,
    };
  }
  return { ...doc, prefilled: false, lockedTemplate: null };
}

export async function saveResumeDocument(userId: string, input: SaveResumeInput) {
  if (!getTemplate(input.templateId).free && !(await isPro(userId))) {
    throw new TemplateLockedError();
  }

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
