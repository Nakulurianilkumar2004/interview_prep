import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { studentProfiles, users } from "@/lib/db/schema";
import type { ProfileInput } from "@/validators/account";

export async function getAccount(userId: string) {
  const [row] = await db
    .select({
      name: users.name,
      email: users.email,
      avatarUrl: users.avatarUrl,
      passwordHash: users.passwordHash,
      createdAt: users.createdAt,
      phone: studentProfiles.phone,
      college: studentProfiles.college,
      degree: studentProfiles.degree,
      graduationYear: studentProfiles.graduationYear,
    })
    .from(users)
    .leftJoin(studentProfiles, eq(studentProfiles.userId, users.id))
    .where(eq(users.id, userId))
    .limit(1);
  if (!row) return null;
  // The hash never leaves the server.
  const { passwordHash, ...account } = row;
  return { ...account, hasPassword: passwordHash !== null };
}

export async function updateProfile(userId: string, input: ProfileInput) {
  const { name, ...profile } = input;
  await db.update(users).set({ name, updatedAt: new Date() }).where(eq(users.id, userId));
  await db
    .insert(studentProfiles)
    .values({ userId, ...profile })
    .onConflictDoUpdate({ target: studentProfiles.userId, set: { ...profile, updatedAt: new Date() } });
}

export type PasswordResult = "ok" | "wrong-password" | "no-password";

export async function changePassword(userId: string, currentPassword: string, newPassword: string): Promise<PasswordResult> {
  const [user] = await db.select({ hash: users.passwordHash }).from(users).where(eq(users.id, userId)).limit(1);
  // Google-only accounts have nothing to change.
  if (!user?.hash) return "no-password";
  if (!(await bcrypt.compare(currentPassword, user.hash))) return "wrong-password";
  await db
    .update(users)
    .set({ passwordHash: await bcrypt.hash(newPassword, 12), updatedAt: new Date() })
    .where(eq(users.id, userId));
  return "ok";
}
