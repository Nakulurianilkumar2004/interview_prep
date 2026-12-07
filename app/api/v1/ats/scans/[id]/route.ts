import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getScanDetail } from "@/services/ats.service";

// A saved scan, for reopening it from the history list. Free: nothing is re-run
// and no credit is touched. Scoped to the signed-in user inside the query.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  // A non-UUID would make Postgres throw — treat it as simply not found.
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Scan not found" }, { status: 404 });
  }

  const scan = await getScanDetail(session.user.id, id);
  if (!scan) return NextResponse.json({ error: "Scan not found" }, { status: 404 });
  return NextResponse.json(scan);
}
