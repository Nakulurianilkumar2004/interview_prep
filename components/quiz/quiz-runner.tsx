"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Clock, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

type Question = { id: string; question: string; topic: string; options: string[] };

type ReviewRow = {
  questionId: string;
  isCorrect: boolean;
  selectedAnswer: string | null;
  correctAnswer: string;
  explanation: string | null;
};

type Result = {
  score: number;
  total: number;
  expired: boolean;
  topicBreakdown: { topic: string; correct: number; total: number }[];
  review: ReviewRow[] | null;
};

type Props = {
  quizId: string;
  title: string;
  durationMinutes: number;
  questionCount: number;
  /** Free quizzes left today; null means unlimited (Pro). */
  freeLeft: number | null;
};

function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function QuizRunner({ quizId, title, durationMinutes, questionCount, freeLeft }: Props) {
  const router = useRouter();
  const [phase, setPhase] = useState<"intro" | "running" | "done">("intro");
  const [starting, setStarting] = useState(false);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [deadline, setDeadline] = useState<number>(0);
  const [remainingMs, setRemainingMs] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [limitHit, setLimitHit] = useState(false);

  // Latest values for the timer's auto-submit, which fires from an interval.
  const answersRef = useRef(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);
  const submittedRef = useRef(false);

  const submit = useCallback(
    async (auto: boolean) => {
      if (submittedRef.current || !attemptId) return;
      submittedRef.current = true;
      setSubmitting(true);
      try {
        const res = await fetch(`/api/v1/quizzes/${quizId}/submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            attemptId,
            answers: questions.map((q) => ({
              questionId: q.id,
              selectedAnswer: answersRef.current[q.id] ?? null,
            })),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          submittedRef.current = false;
          toast.error(data.error ?? "Could not submit quiz");
          return;
        }
        setResult(data);
        setPhase("done");
        if (auto) toast.info("Time's up — your quiz was submitted automatically");
      } finally {
        setSubmitting(false);
      }
    },
    [attemptId, quizId, questions],
  );

  useEffect(() => {
    if (phase !== "running") return;
    const tick = () => {
      const left = deadline - Date.now();
      setRemainingMs(left);
      if (left <= 0) submit(true);
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [phase, deadline, submit]);

  async function start() {
    setStarting(true);
    try {
      const res = await fetch(`/api/v1/quizzes/${quizId}/start`, { method: "POST" });
      const data = await res.json();
      if (res.status === 402) {
        setLimitHit(true);
        return;
      }
      if (!res.ok) {
        toast.error(data.error ?? "Could not start quiz");
        return;
      }
      setAttemptId(data.attemptId);
      setQuestions(data.questions);
      setDeadline(Date.now() + data.remainingMs);
      setPhase("running");
    } finally {
      setStarting(false);
    }
  }

  // ── Intro ────────────────────────────────────────────────────────────
  if (phase === "intro") {
    const blocked = limitHit || (freeLeft !== null && freeLeft <= 0);
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>
            {questionCount} questions · {durationMinutes} minutes · auto-submits when time runs out
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {freeLeft !== null && (
            <p className="text-sm text-muted-foreground">
              Free plan: {Math.max(0, freeLeft)} of 2 quizzes left today. Pro is unlimited and shows
              full step-by-step explanations.
            </p>
          )}
          {blocked ? (
            <div className="space-y-2">
              <p className="text-sm text-destructive">
                You&apos;ve used today&apos;s 2 free quizzes. They reset at midnight IST.
              </p>
              <Button render={<Link href="/dashboard/billing" />} className="w-full">
                Get unlimited quizzes with Pro
              </Button>
            </div>
          ) : (
            <Button className="w-full" onClick={start} disabled={starting}>
              {starting ? "Starting..." : "Start quiz"}
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  // ── Results ──────────────────────────────────────────────────────────
  if (phase === "done" && result) {
    const reviewMap = new Map((result.review ?? []).map((r) => [r.questionId, r]));
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl tabular-nums">
              {result.score}/{result.total}
            </CardTitle>
            <CardDescription>
              {result.expired
                ? "Time had already run out — answers after the deadline aren't counted."
                : `${Math.round((result.score / Math.max(1, result.total)) * 100)}% accuracy`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm font-medium">Topic-wise accuracy</p>
            {result.topicBreakdown.map((t) => {
              const pct = Math.round((t.correct / Math.max(1, t.total)) * 100);
              return (
                <div key={t.topic} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{t.topic}</span>
                    <span className="tabular-nums text-muted-foreground">
                      {t.correct}/{t.total} · {pct}%
                    </span>
                  </div>
                  <Progress value={pct} />
                </div>
              );
            })}
          </CardContent>
        </Card>

        {result.review === null ? (
          <Card className="border-warning/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Lock className="size-4" /> Answers & explanations are on Pro
              </CardTitle>
              <CardDescription>
                See which questions you missed and a step-by-step explanation for each.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button render={<Link href="/dashboard/billing" />} className="w-full">
                Unlock with a Pro pass
              </Button>
            </CardContent>
          </Card>
        ) : (
          questions.map((q) => {
            const row = reviewMap.get(q.id);
            return (
              <Card key={q.id} className={row?.isCorrect ? "border-success/40" : "border-destructive/40"}>
                <CardHeader>
                  <CardTitle className="text-base">{q.question}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1 text-sm">
                  <p>Your answer: {row?.selectedAnswer ?? "(skipped)"}</p>
                  {!row?.isCorrect && <p>Correct answer: {row?.correctAnswer}</p>}
                  {row?.explanation && (
                    <p className="text-muted-foreground">{row.explanation}</p>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
        <Button variant="outline" onClick={() => router.push("/dashboard/quizzes")}>
          Back to quizzes
        </Button>
      </div>
    );
  }

  // ── Running ──────────────────────────────────────────────────────────
  const answeredCount = Object.keys(answers).length;
  const urgent = remainingMs < 60_000;

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 -mx-1 space-y-2 bg-background/95 px-1 pb-2 pt-1 backdrop-blur">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {answeredCount}/{questions.length} answered
          </span>
          <Badge variant={urgent ? "destructive" : "outline"} className="gap-1 tabular-nums">
            <Clock className="size-3" /> {formatClock(remainingMs)}
          </Badge>
        </div>
        <Progress value={(answeredCount / Math.max(1, questions.length)) * 100} />
      </div>

      {questions.map((q, index) => (
        <Card key={q.id}>
          <CardHeader>
            <CardTitle className="text-base">
              {index + 1}. {q.question}
            </CardTitle>
            <CardDescription>{q.topic}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {q.options.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: option }))}
                className={`rounded-md border px-3 py-2 text-left text-sm transition-colors ${
                  answers[q.id] === option ? "border-primary bg-primary/10" : "hover:bg-muted"
                }`}
              >
                {option}
              </button>
            ))}
          </CardContent>
        </Card>
      ))}

      <Button onClick={() => submit(false)} disabled={submitting} className="w-full">
        {submitting ? "Submitting..." : "Submit quiz"}
      </Button>
    </div>
  );
}
