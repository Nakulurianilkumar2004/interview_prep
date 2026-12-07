import Link from "next/link";
import { auth } from "@/lib/auth";
import { getFreeQuizzesLeftToday, listQuizzes } from "@/services/quiz.service";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Quiz Arena" };

export default async function QuizzesPage() {
  const session = await auth();
  const [quizzes, freeLeft] = await Promise.all([
    listQuizzes(),
    getFreeQuizzesLeftToday(session!.user!.id),
  ]);

  const byTrack = new Map<string, typeof quizzes>();
  for (const q of quizzes) byTrack.set(q.track, [...(byTrack.get(q.track) ?? []), q]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Quiz Arena</h1>
          <p className="text-muted-foreground">
            Timed, role-based OA practice. 20 minutes, auto-submit, topic-wise accuracy.
          </p>
        </div>
        <Badge variant={freeLeft === null ? "success" : "outline"}>
          {freeLeft === null ? "Pro · unlimited" : `${freeLeft} of 2 free quizzes left today`}
        </Badge>
      </div>

      {[...byTrack.entries()].map(([track, items]) => (
        <section key={track} className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {track}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {items.map((quiz) => (
              <Link key={quiz.id} href={`/dashboard/quizzes/${quiz.id}`}>
                <Card className="h-full transition-colors hover:border-foreground/30">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-base">{quiz.title}</CardTitle>
                      <Badge variant="outline">{quiz.durationMinutes} min</Badge>
                    </div>
                    <CardDescription>{quiz.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
