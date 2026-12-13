import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";

/**
 * Edge-safe base config: no DB access here, so this object is what the
 * middleware (proxy.ts) runs on. The full config in lib/auth/index.ts spreads
 * this and adds the DB-backed signIn callback.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  callbacks: {
    authorized({ auth, request }) {
      const isDashboard = request.nextUrl.pathname.startsWith("/dashboard");
      return isDashboard ? Boolean(auth?.user) : true;
    },
    jwt({ token, user, trigger, session }) {
      if (user) token.userId = user.id;
      // Sent after the student renames themselves on the profile page.
      const renamed = trigger === "update" ? session?.user?.name : undefined;
      if (typeof renamed === "string") token.name = renamed.slice(0, 100);
      return token;
    },
    session({ session, token }) {
      if (session.user && token.userId) {
        session.user.id = token.userId as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
