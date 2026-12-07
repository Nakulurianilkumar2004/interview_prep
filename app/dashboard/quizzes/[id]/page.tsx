import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { getFreeQuizzesLeftToday, getQuizMeta } from "@/services/quiz.service";
import { QuizRunner } from "@/components/quiz/quiz-runner";

export default async function QuizAttemptPage({ params }: PageProps<"/dashboard/quizzes/[id]">) {
  const { id } = await params;
  const session = await auth();
  const [meta, freeLeft] = await Promise.all([
    getQuizMeta(id),
    getFreeQuizzesLeftToday(session!.user!.id),
  ]);
  if (!meta) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {meta.quiz.track}
        </p>
        <h1 className="text-2xl font-semibold">{meta.quiz.title}</h1>
        <p className="text-muted-foreground">{meta.quiz.description}</p>
      </div>
      <QuizRunner
        quizId={id}
        title={meta.quiz.title}
        durationMinutes={meta.quiz.durationMinutes}
        questionCount={meta.questionCount}
        freeLeft={freeLeft}
      />
    </div>
  );
}
