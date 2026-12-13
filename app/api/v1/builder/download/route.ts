import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { claimFreeTemplate } from "@/lib/billing/credits";
import { isPro } from "@/lib/billing/entitlements";
import { PRO_PRICE } from "@/lib/billing/limits";
import { RESUME_TEMPLATES } from "@/lib/builder/templates";
import { checkBuilderSaveLimit } from "@/lib/ratelimit";
import { rateLimited } from "@/lib/dsa/route-helpers";

const schema = z.object({ templateId: z.enum(RESUME_TEMPLATES.map((t) => t.id) as [string, ...string[]]) });

// Asked right before a PDF download: may this student download this template?
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const limit = await checkBuilderSaveLimit(session.user.id);
  if (!limit.success) return rateLimited(limit.retryAfterSeconds);

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Unknown template." }, { status: 400 });

  if (!(await isPro(session.user.id)) && !(await claimFreeTemplate(session.user.id, parsed.data.templateId))) {
    return NextResponse.json(
      { error: `Your free resume uses another template. Pro downloads all of them for ${PRO_PRICE}.`, code: "UPGRADE" },
      { status: 402 },
    );
  }
  return NextResponse.json({ ok: true });
}
