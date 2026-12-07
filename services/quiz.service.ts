import { and, count, eq, gte, isNotNull, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { quizzes, quizQuestions, quizAttempts, quizAnswers } from "@/lib/db/schema";
import { isPro } from "@/lib/billing/entitlements";
import type { SubmitQuizInput } from "@/validators/quiz";

export const FREE_QUIZZES_PER_DAY = 2;
// Client auto-submits at expiry; the server tolerates this much network lag
// or tab-throttling before treating the attempt as expired.
const SUBMIT_GRACE_MS = 60_000;
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export class QuizLimitError extends Error {
  constructor() {
    super(
      `You've used your ${FREE_QUIZZES_PER_DAY} free quizzes for today. Get a Pro pass for unlimited quizzes.`,
    );
    this.name = "QuizLimitError";
  }
}

// Daily quota resets at midnight IST — the audience is Indian students.
function startOfTodayIst(): Date {
  const shifted = new Date(Date.now() + IST_OFFSET_MS);
  shifted.setUTCHours(0, 0, 0, 0);
  return new Date(shifted.getTime() - IST_OFFSET_MS);
}

export async function listQuizzes() {
  return db
    .select({
      id: quizzes.id,
      title: quizzes.title,
      description: quizzes.description,
      track: quizzes.track,
      difficulty: quizzes.difficulty,
      durationMinutes: quizzes.durationMinutes,
    })
    .from(quizzes)
    .orderBy(quizzes.track, quizzes.title);
}

export async function getQuizMeta(quizId: string) {
  const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, quizId)).limit(1);
  if (!quiz) return null;
  const [row] = await db
    .select({ value: count() })
    .from(quizQuestions)
    .where(eq(quizQuestions.quizId, quizId));
  return { quiz, questionCount: Number(row?.value ?? 0) };
}

export async function getFreeQuizzesLeftToday(userId: string): Promise<number | null> {
  if (await isPro(userId)) return null; // null = unlimited
  const [row] = await db
    .select({ value: count() })
    .from(quizAttempts)
    .where(and(eq(quizAttempts.userId, userId), gte(quizAttempts.startedAt, startOfTodayIst())));
  return Math.max(0, FREE_QUIZZES_PER_DAY - Number(row?.value ?? 0));
}

/**
 * Starts (or resumes) an attempt. Questions are only sent after this call,
 * and the timer is anchored to the server's startedAt so a refresh can't
 * reset it. Resuming an unexpired in-progress attempt doesn't count against
 * the free daily quota a second time.
 */
export async function startQuizAttempt(userId: string, quizId: string) {
  const meta = await getQuizMeta(quizId);
  if (!meta) return null;
  const { quiz, questionCount } = meta;
  const durationMs = quiz.durationMinutes * 60_000;

  const [open] = await db
    .select()
    .from(quizAttempts)
    .where(
      and(
        eq(quizAttempts.userId, userId),
        eq(quizAttempts.quizId, quizId),
        isNull(quizAttempts.completedAt),
      ),
    )
    .limit(1);

  let attempt = open && open.startedAt.getTime() + durationMs > Date.now() ? open : null;

  if (!attempt) {
    const left = await getFreeQuizzesLeftToday(userId);
    if (left !== null && left <= 0) throw new QuizLimitError();

    [attempt] = await db
      .insert(quizAttempts)
      // App-side timestamp (not the DB default) so remaining time is computed
      // against the same clock that anchored it — Neon's clock can differ by
      // a second or more.
      .values({ userId, quizId, totalQuestions: questionCount, startedAt: new Date() })
      .returning();
  }

  const questions = await db
    .select({
      id: quizQuestions.id,
      question: quizQuestions.question,
      topic: quizQuestions.topic,
      options: quizQuestions.options,
    })
    .from(quizQuestions)
    .where(eq(quizQuestions.quizId, quizId));

  return {
    attemptId: attempt.id,
    startedAt: attempt.startedAt,
    durationMs,
    questions,
  };
}

export type TopicBreakdown = { topic: string; correct: number; total: number };

export async function submitQuizAttempt(userId: string, input: SubmitQuizInput) {
  const [attempt] = await db
    .select()
    .from(quizAttempts)
    .where(
      and(
        eq(quizAttempts.id, input.attemptId),
        eq(quizAttempts.userId, userId),
        eq(quizAttempts.quizId, input.quizId),
      ),
    )
    .limit(1);
  if (!attempt) throw new Error("Quiz attempt not found");

  // Claim the attempt atomically so a double-submit can't be scored twice.
  const claimed = await db
    .update(quizAttempts)
    .set({ completedAt: new Date() })
    .where(and(eq(quizAttempts.id, attempt.id), isNull(quizAttempts.completedAt)))
    .returning({ id: quizAttempts.id });
  if (claimed.length === 0) throw new Error("This attempt was already submitted");

  const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, input.quizId)).limit(1);
  const questions = await db
    .select()
    .from(quizQuestions)
    .where(eq(quizQuestions.quizId, input.quizId));

  const expired =
    Date.now() > attempt.startedAt.getTime() + quiz.durationMinutes * 60_000 + SUBMIT_GRACE_MS;

  // Dedupe by questionId so a client can't submit one question repeatedly to
  // inflate the score past totalQuestions. Answers after expiry are ignored.
  const answerMap = new Map(
    expired ? [] : input.answers.map((a) => [a.questionId, a.selectedAnswer] as const),
  );

  const graded = questions.map((q) => {
    const selected = answerMap.get(q.id) ?? null;
    return { question: q, selected, isCorrect: selected !== null && selected === q.correctAnswer };
  });

  const score = graded.filter((g) => g.isCorrect).length;

  await db
    .update(quizAttempts)
    .set({ score, totalQuestions: questions.length })
    .where(eq(quizAttempts.id, attempt.id));

  if (graded.length > 0) {
    await db.insert(quizAnswers).values(
      graded.map((g) => ({
        attemptId: attempt.id,
        questionId: g.question.id,
        selectedAnswer: g.selected,
        isCorrect: g.isCorrect,
      })),
    );
  }

  const topicMap = new Map<string, TopicBreakdown>();
  for (const g of graded) {
    const entry = topicMap.get(g.question.topic) ?? {
      topic: g.question.topic,
      correct: 0,
      total: 0,
    };
    entry.total += 1;
    if (g.isCorrect) entry.correct += 1;
    topicMap.set(g.question.topic, entry);
  }

  const pro = await isPro(userId);

  return {
    score,
    total: questions.length,
    expired,
    topicBreakdown: [...topicMap.values()],
    // Free users get the score only — per-question answers and step-by-step
    // explanations are stripped server-side, never just hidden in the UI.
    review: pro
      ? graded.map((g) => ({
          questionId: g.question.id,
          isCorrect: g.isCorrect,
          selectedAnswer: g.selected,
          correctAnswer: g.question.correctAnswer,
          explanation: g.question.explanation,
        }))
      : null,
  };
}

// Accuracy aggregates for the public portfolio and dashboard.
export async function getQuizStats(userId: string) {
  const attempts = await db
    .select({
      score: quizAttempts.score,
      totalQuestions: quizAttempts.totalQuestions,
    })
    .from(quizAttempts)
    .where(and(eq(quizAttempts.userId, userId), isNotNull(quizAttempts.completedAt)));

  const completed = attempts.filter((a) => a.totalQuestions > 0);
  const correct = completed.reduce((sum, a) => sum + a.score, 0);
  const total = completed.reduce((sum, a) => sum + a.totalQuestions, 0);
  return {
    attempts: completed.length,
    accuracyPercent: total > 0 ? Math.round((correct / total) * 100) : null,
  };
}
