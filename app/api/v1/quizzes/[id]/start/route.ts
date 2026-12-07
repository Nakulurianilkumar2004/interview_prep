import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { startQuizAttempt, QuizLimitError } from "@/services/quiz.service";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    const started = await startQuizAttempt(session.user.id, id);
    if (!started) return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    return NextResponse.json({
      attemptId: started.attemptId,
      // The client derives remaining time from this, so a refresh can't reset it.
      remainingMs: Math.max(
        0,
        started.startedAt.getTime() + started.durationMs - Date.now(),
      ),
      questions: started.questions,
    });
  } catch (err) {
    if (err instanceof QuizLimitError) {
      return NextResponse.json(
        { error: err.message, code: "QUIZ_LIMIT" },
        { status: 402 },
      );
    }
    throw err;
  }
}
