import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { checkAiLimit } from "@/lib/ratelimit";
import { runAtsScanSchema } from "@/validators/ats";
import { runAtsScan } from "@/services/ats.service";
import { AiLimitExceededError } from "@/lib/ai/limits";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { success, retryAfterSeconds } = await checkAiLimit(session.user.id);
  if (!success) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = runAtsScanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  try {
    const result = await runAtsScan(session.user.id, parsed.data);

    if (result.status === "no_credits") {
      return NextResponse.json(
        {
          error: "No ATS scan credits left. Buy a Pro pass to unlock the AI deep report.",
          code: "NO_SCAN_CREDITS",
          precheck: result.precheck,
        },
        { status: 402 },
      );
    }

    if (result.status === "ai_failed") {
      return NextResponse.json(
        {
          error:
            "The AI deep report failed this time — your credit was not used. The local pre-check is below; please retry.",
          code: "AI_FAILED",
          precheck: result.precheck,
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      scanId: result.scanId,
      cached: result.cached,
      precheck: result.precheck,
      aiReport: result.aiReport,
    });
  } catch (err) {
    if (err instanceof AiLimitExceededError) {
      return NextResponse.json({ error: err.message }, { status: 429 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Scan failed" },
      { status: 500 },
    );
  }
}
