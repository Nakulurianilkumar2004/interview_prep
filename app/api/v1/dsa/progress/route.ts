import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { updateProgressSchema } from "@/validators/dsa";
import { updateProgress } from "@/services/dsa.service";

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = updateProgressSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const result = await updateProgress(session.user.id, parsed.data);
  if (!result) return NextResponse.json({ error: "Problem not found" }, { status: 404 });
  if ("blocked" in result) {
    return NextResponse.json(
      { error: "Pass all the test cases for this problem first — then you can mark it solved or queue it for revision." },
      { status: 409 },
    );
  }
  return NextResponse.json(result);
}
