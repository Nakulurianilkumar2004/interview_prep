import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { eq } from "drizzle-orm";
import { authConfig } from "./config";
import { findUserByEmail, verifyCredentials } from "@/services/auth.service";
import { loginSchema } from "@/validators/auth";
import { checkAuthLimit } from "@/lib/ratelimit";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

async function findOrCreateGoogleUser(
  email: string,
  name: string | null | undefined,
  image: string | null | undefined,
) {
  const existing = await findUserByEmail(email);

  if (!existing) {
    const [created] = await db
      .insert(users)
      .values({ email, name, avatarUrl: image, authProvider: "google", isVerified: true })
      .returning({ id: users.id });
    return created.id;
  }

  await db
    .update(users)
    .set({
      lastLoginAt: new Date(),
      isVerified: true,
      avatarUrl: existing.avatarUrl ?? image,
      // Google just proved this person owns the inbox. If the account was
      // created by password sign-up and never verified, whoever registered it
      // may not be the owner (someone could pre-register a victim's email),
      // so the unverified password is discarded.
      ...(existing.isVerified ? {} : { passwordHash: null }),
    })
    .where(eq(users.id, existing.id));
  return existing.id;
}

export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
  ...authConfig,
  providers: [
    ...authConfig.providers,
    Credentials({
      id: "credentials",
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw, request) {
        const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
        if (!(await checkAuthLimit(ip)).success) return null;

        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;

        const user = await verifyCredentials(parsed.data.email, parsed.data.password);
        if (!user) return null;

        await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));
        return {
          id: user.id,
          email: user.email,
          name: user.name ?? undefined,
          image: user.avatarUrl ?? undefined,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      // authorize() already resolved the real DB user id for passwords.
      if (account?.provider === "credentials") return true;
      if (account?.provider !== "google" || !user.email) return false;

      // Put the DB uuid (not Google's subject id) into the JWT via the jwt
      // callback, which reads user.id.
      user.id = await findOrCreateGoogleUser(user.email, user.name, user.image);
      return true;
    },
  },
});
