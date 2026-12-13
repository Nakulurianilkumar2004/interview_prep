import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { checkAptitudeLimit } from "@/lib/ratelimit";
import { PRO_PRICE } from "@/lib/billing/limits";
import { startTest } from "@/services/aptitude.service";
import { startTestSchema } from "@/validators/aptitude";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await checkAptitudeLimit(session.user.id)).success) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }
  const parsed = startTestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Pick a test to start." }, { status: 400 });
  const test = await startTest(session.user.id, parsed.data.kind);
  if (!test) {
    return NextResponse.json(
      { error: `You've used your free test. Pro opens every test for ${PRO_PRICE}.`, code: "UPGRADE" },
      { status: 402 },
    );
  }
  return NextResponse.json(test);
}
