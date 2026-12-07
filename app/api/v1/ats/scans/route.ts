import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { listScanHistory } from "@/services/ats.service";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const history = await listScanHistory(session.user.id);
  return NextResponse.json({ history });
}
