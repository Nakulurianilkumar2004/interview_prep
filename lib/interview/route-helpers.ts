import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { checkAiLimit } from "@/lib/ratelimit";
import type { Session } from "next-auth";
import { AiLimitExceededError } from "@/lib/ai/limits";
import { AiUnavailableError } from "@/lib/ai/router";
import { InterviewError } from "@/services/interview.service";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Shared sign-in check, burst limit and error mapping for the interview routes. */
export async function handleInterviewRequest(
  run: (userId: string, user: Session["user"]) => Promise<unknown>,
  limit: typeof checkAiLimit = checkAiLimit,
) {
  const session = await auth();
  if (!session?.user) return fail("Unauthorized", 401);
  if (!(await limit(session.user.id)).success) {
    return fail("Too many requests. Please wait a moment and try again.", 429);
  }

  try {
    return NextResponse.json(await run(session.user.id, session.user));
  } catch (err) {
    if (err instanceof InterviewError) return fail(err.message, err.status);
    if (err instanceof AiLimitExceededError) return fail(err.message, 429);
    if (err instanceof AiUnavailableError) return fail(err.message, 503);
    console.error("Interview request failed:", err);
    return fail("Something went wrong. Please try again.", 500);
  }
}

export function parseId(id: string): string {
  if (!z.string().uuid().safeParse(id).success) throw new InterviewError("Interview not found", 404);
  return id;
}
