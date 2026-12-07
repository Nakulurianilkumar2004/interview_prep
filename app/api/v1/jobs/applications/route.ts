import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { saveApplicationSchema } from "@/validators/jobs";
import { saveApplication, listUserApplications } from "@/services/jobs.service";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const applications = await listUserApplications(session.user.id);
  return NextResponse.json({ applications });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = saveApplicationSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const { jobPostingId, status, notes } = parsed.data;
  const application = await saveApplication(session.user.id, jobPostingId, status, notes);
  return NextResponse.json({ application });
}
