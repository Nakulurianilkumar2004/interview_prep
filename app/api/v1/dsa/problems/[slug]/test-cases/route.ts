import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { checkDsaTestsLimit } from "@/lib/ratelimit";
import { rateLimited } from "@/lib/dsa/route-helpers";
import { getTestInputs } from "@/services/dsa-judge.service";
import { isPro } from "@/lib/billing/entitlements";
import { canOpenProblem } from "@/lib/billing/limits";

// Inputs only — expected outputs never leave the server. The browser needs
// every input (hidden cases included) to run a submission locally.
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const limit = await checkDsaTestsLimit(session.user.id);
  if (!limit.success) return rateLimited(limit.retryAfterSeconds);

  const { slug } = await params;
  if (!canOpenProblem(slug, await isPro(session.user.id))) {
    return NextResponse.json({ error: "This problem is on Pro.", code: "UPGRADE" }, { status: 402 });
  }
  const data = await getTestInputs(slug);
  if (!data) return NextResponse.json({ error: "Problem not found" }, { status: 404 });
  return NextResponse.json(data);
}
