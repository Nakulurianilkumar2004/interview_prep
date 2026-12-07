import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { submitQuizSchema } from "@/validators/quiz";
import { submitQuizAttempt } from "@/services/quiz.service";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const parsed = submitQuizSchema.safeParse({ ...body, quizId: id });
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  try {
    const result = await submitQuizAttempt(session.user.id, parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not submit quiz" },
      { status: 400 },
    );
  }
}
