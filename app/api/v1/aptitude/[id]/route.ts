import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { checkAptitudeLimit } from "@/lib/ratelimit";
import { submitTest } from "@/services/aptitude.service";
import { submitTestSchema } from "@/validators/aptitude";

export async function POST(request: Request, { params }: RouteContext<"/api/v1/aptitude/[id]">) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await checkAptitudeLimit(session.user.id)).success) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }
  const { id } = await params;
  const parsed = submitTestSchema.safeParse(await request.json().catch(() => null));
  if (!z.string().uuid().safeParse(id).success || !parsed.success) {
    return NextResponse.json({ error: "Couldn't read your answers." }, { status: 400 });
  }
  if (!(await submitTest(session.user.id, id, parsed.data.answers))) {
    return NextResponse.json({ error: "Test not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
