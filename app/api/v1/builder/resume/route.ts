import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { MAX_BODY_BYTES } from "@/lib/builder/limits";
import { checkBuilderSaveLimit } from "@/lib/ratelimit";
import { rateLimited } from "@/lib/dsa/route-helpers";
import { saveResumeSchema } from "@/validators/builder";
import {
  getResumeDocument,
  saveResumeDocument,
  TemplateLockedError,
} from "@/services/builder.service";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await getResumeDocument(session.user.id));
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const limit = await checkBuilderSaveLimit(session.user.id);
  if (!limit.success) return rateLimited(limit.retryAfterSeconds);

  // Read as text first so an oversized body is refused before it is parsed.
  const raw = await request.text().catch(() => "");
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "This resume is too large to save. Shorten some sections." }, { status: 413 });
  }
  let json: unknown = null;
  try {
    json = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = saveResumeSchema.safeParse(json);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const where = issue?.path.length ? ` (${issue.path.join(" › ")})` : "";
    return NextResponse.json({ error: `${issue?.message ?? "Invalid resume"}${where}` }, { status: 400 });
  }

  try {
    await saveResumeDocument(session.user.id, parsed.data);
    return NextResponse.json({ ok: true, savedAt: new Date().toISOString() });
  } catch (err) {
    if (err instanceof TemplateLockedError) {
      return NextResponse.json({ error: err.message, code: "TEMPLATE_LOCKED" }, { status: 402 });
    }
    console.error("Saving resume failed:", err);
    return NextResponse.json({ error: "Could not save your resume. Please try again." }, { status: 500 });
  }
}
