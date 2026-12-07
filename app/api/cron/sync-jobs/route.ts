import { NextResponse } from "next/server";
import { syncAllJobSources } from "@/services/jobs.service";

export const maxDuration = 300;

// Hit every 12 hours by Vercel Cron (see vercel.json). Vercel sends the
// CRON_SECRET as a Bearer token; the same header works for manual runs.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const summary = await syncAllJobSources();
  return NextResponse.json({ ok: true, summary });
}
