import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { checkAccountLimit } from "@/lib/ratelimit";

export const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/** The signed-in user's id, or the response to send back instead. */
export async function accountUser(): Promise<string | NextResponse> {
  const session = await auth();
  if (!session?.user) return fail("Unauthorized", 401);
  // Also slows guessing the current password from a borrowed session.
  if (!(await checkAccountLimit(session.user.id)).success) {
    return fail("Too many attempts. Please wait a minute and try again.", 429);
  }
  return session.user.id;
}
