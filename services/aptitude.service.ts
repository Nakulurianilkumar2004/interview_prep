import { and, desc, eq, isNotNull, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { aptitudeAttempts } from "@/lib/db/schema";
import { topicByName } from "@/lib/aptitude/bank";
import { buildTest, SECONDS_PER_QUESTION } from "@/lib/aptitude/config";
import { grade } from "@/lib/aptitude/grade";
import { claimFreeTest, refundFreeTest } from "@/lib/billing/credits";
import { isPro } from "@/lib/billing/entitlements";

/** Returns null when a free student has already taken their one test. */
export async function startTest(userId: string, kind: string) {
  const questions = buildTest(kind, Math.floor(Math.random() * 2 ** 31));
  const free = !(await isPro(userId));
  if (free && !(await claimFreeTest(userId))) return null;

  try {
    const [row] = await db
      .insert(aptitudeAttempts)
      .values({ userId, kind, questions, total: questions.length })
      .returning({ id: aptitudeAttempts.id });
    return { id: row.id };
  } catch (err) {
    if (free) await refundFreeTest(userId);
    throw err;
  }
}

/** One minute a question, counted from when the test was created. */
export function secondsLeft(attempt: { total: number; createdAt: Date }): number {
  const used = Math.floor((Date.now() - attempt.createdAt.getTime()) / 1000);
  return Math.max(0, attempt.total * SECONDS_PER_QUESTION - used);
}

export async function getAttempt(userId: string, id: string) {
  const [row] = await db
    .select()
    .from(aptitudeAttempts)
    .where(and(eq(aptitudeAttempts.id, id), eq(aptitudeAttempts.userId, userId)))
    .limit(1);
  return row ?? null;
}

/** Grades once; a second submit changes nothing. Returns false if there is no such test. */
export async function submitTest(userId: string, id: string, answers: (number | null)[]) {
  const row = await getAttempt(userId, id);
  if (!row) return false;
  if (row.finishedAt) return true;
  const padded = row.questions.map((_, i) => answers[i] ?? null);
  await db
    .update(aptitudeAttempts)
    .set({ answers: padded, score: grade(row.questions, padded).score, finishedAt: new Date() })
    .where(and(eq(aptitudeAttempts.id, row.id), isNull(aptitudeAttempts.finishedAt)));
  return true;
}

export type Tally = { correct: number; total: number };

/** Everything the progress panels need, from the student's last 60 finished tests. */
export async function getProgress(userId: string) {
  const rows = await db
    .select()
    .from(aptitudeAttempts)
    .where(and(eq(aptitudeAttempts.userId, userId), isNotNull(aptitudeAttempts.finishedAt)))
    .orderBy(desc(aptitudeAttempts.createdAt))
    .limit(60);

  const topics: Record<string, Tally> = {};
  /** Best score per kind of test, as a percentage. */
  const best: Record<string, number> = {};
  const all: Tally = { correct: 0, total: 0 };
  const attempts = rows.map((row) => {
    row.questions.forEach((question, i) => {
      const id = topicByName(question.topic)?.id;
      const right = row.answers?.[i] === question.answer;
      all.total++;
      if (right) all.correct++;
      if (!id) return;
      topics[id] ??= { correct: 0, total: 0 };
      topics[id].total++;
      if (right) topics[id].correct++;
    });
    const percent = Math.round(((row.score ?? 0) / row.total) * 100);
    best[row.kind] = Math.max(best[row.kind] ?? 0, percent);
    return { id: row.id, kind: row.kind, score: row.score ?? 0, total: row.total, percent, createdAt: row.createdAt };
  });

  return { attempts, topics, best, all };
}
