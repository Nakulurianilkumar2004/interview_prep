import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { updateApplicationSchema } from "@/validators/jobs";
import { updateApplication } from "@/services/jobs.service";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = updateApplicationSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const { id } = await params;
  const updated = await updateApplication(session.user.id, id, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }
  return NextResponse.json({ application: updated });
}
