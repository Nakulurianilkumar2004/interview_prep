import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { checkDsaSubmitLimit } from "@/lib/ratelimit";
import { rateLimited } from "@/lib/dsa/route-helpers";
import { judgeBrowserResults } from "@/services/dsa-judge.service";
import { submitClientResultsSchema } from "@/validators/dsa";

// JavaScript / Python submissions: the browser ran the code and reports what
// each test case printed; the server grades against the real expected outputs.
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const limit = await checkDsaSubmitLimit(session.user.id);
  if (!limit.success) return rateLimited(limit.retryAfterSeconds);

  const parsed = submitClientResultsSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const verdict = await judgeBrowserResults(session.user.id, parsed.data);
  if (!verdict) return NextResponse.json({ error: "Problem not found" }, { status: 404 });
  if ("error" in verdict) return NextResponse.json({ error: verdict.error }, { status: 400 });
  return NextResponse.json(verdict);
}
