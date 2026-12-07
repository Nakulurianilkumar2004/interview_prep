import { and, eq, ne } from "drizzle-orm";
import { db } from "@/lib/db";
import { resumeDocuments, studentProfiles, users } from "@/lib/db/schema";
import { getDsaStats, listUserBadges } from "@/services/dsa.service";
import { getQuizStats } from "@/services/quiz.service";
import { parseStoredResume } from "@/lib/builder/stored";
import type { UpdateProfileInput } from "@/validators/profile";

export class UsernameTakenError extends Error {
  constructor() {
    super("That username is already taken");
    this.name = "UsernameTakenError";
  }
}

export async function getOwnProfile(userId: string) {
  const [row] = await db
    .select()
    .from(studentProfiles)
    .where(eq(studentProfiles.userId, userId))
    .limit(1);
  return row ?? null;
}

export async function saveProfile(userId: string, input: UpdateProfileInput) {
  const [taken] = await db
    .select({ id: studentProfiles.id })
    .from(studentProfiles)
    .where(and(eq(studentProfiles.username, input.username), ne(studentProfiles.userId, userId)))
    .limit(1);
  if (taken) throw new UsernameTakenError();

  const values = {
    username: input.username,
    isPublic: input.isPublic,
    showResume: input.showResume,
    headline: input.headline || null,
    college: input.college || null,
    githubUsername: input.githubUsername || null,
    leetcodeUsername: input.leetcodeUsername || null,
    linkedinUrl: input.linkedinUrl || null,
    updatedAt: new Date(),
  };

  try {
    await db
      .insert(studentProfiles)
      .values({ userId, ...values })
      .onConflictDoUpdate({ target: studentProfiles.userId, set: values });
  } catch (err) {
    // Lost a race with another user claiming the same username.
    if (err instanceof Error && /unique|duplicate/i.test(`${err.message} ${String(err.cause)}`)) {
      throw new UsernameTakenError();
    }
    throw err;
  }
}

export async function getPublicPortfolio(username: string) {
  const [profile] = await db
    .select()
    .from(studentProfiles)
    .where(and(eq(studentProfiles.username, username), eq(studentProfiles.isPublic, true)))
    .limit(1);
  if (!profile) return null;

  const [user] = await db
    .select({ name: users.name, avatarUrl: users.avatarUrl })
    .from(users)
    .where(eq(users.id, profile.userId))
    .limit(1);

  const [dsa, badges, quiz, resumeRow] = await Promise.all([
    getDsaStats(profile.userId),
    listUserBadges(profile.userId),
    getQuizStats(profile.userId),
    profile.showResume
      ? db
          .select()
          .from(resumeDocuments)
          .where(eq(resumeDocuments.userId, profile.userId))
          .limit(1)
          .then((r) => r[0] ?? null)
      : Promise.resolve(null),
  ]);

  return {
    profile,
    user,
    dsa,
    badges,
    quiz,
    resume: resumeRow
      ? parseStoredResume(resumeRow)
      : null,
  };
}
