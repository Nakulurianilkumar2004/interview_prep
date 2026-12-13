import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { consumeInterviewCredit, refundInterviewCredit } from "@/lib/billing/credits";
import { getEntitlements } from "@/lib/billing/entitlements";
import { PRO_PRICE } from "@/lib/billing/limits";
import { interviewSessions, resumeDocuments } from "@/lib/db/schema";
import { generateJson } from "@/lib/ai/gateway";
import { followUpSchema, interviewReportSchema, questionsSchema, type InterviewReport } from "@/lib/ai/schemas/interview";
import {
  buildFollowUpPrompt,
  buildQuestionsPrompt,
  buildReportPrompt,
  FOLLOW_UP_SYSTEM_PROMPT,
  QUESTIONS_SYSTEM_PROMPT,
  REPORT_SYSTEM_PROMPT,
} from "@/lib/ai/prompts/interview";
import { parseStoredResume } from "@/lib/builder/stored";
import { AiUnavailableError } from "@/lib/ai/router";
import { COMPANY_PACKS } from "@/lib/prep/companies";
import { MIN_RESUME_CHARS, pickHrQuestions, SHORT_ANSWER_FOLLOW_UP, type Difficulty, type InterviewRole, type InterviewType } from "@/lib/interview/config";
import { canFollowUp, insertFollowUp, isShortAnswer, redactContacts, resumeToText, type Turn } from "@/lib/interview/flow";
import type { AnswerInput, StartInterviewInput } from "@/validators/interview";

/** A problem the student can act on; the message is shown to them. */
export class InterviewError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "InterviewError";
  }
}

const setupOf = (row: { type: string; role: string; difficulty: string }) => ({
  type: row.type as InterviewType,
  role: row.role as InterviewRole,
  difficulty: row.difficulty as Difficulty,
});

async function savedResumeText(userId: string): Promise<string> {
  const [row] = await db.select().from(resumeDocuments).where(eq(resumeDocuments.userId, userId)).limit(1);
  const text = row ? resumeToText(parseStoredResume(row).data) : "";
  if (text.length < MIN_RESUME_CHARS) {
    throw new InterviewError("Upload your resume as a PDF to start.", 400);
  }
  return text;
}

export async function hasSavedResume(userId: string): Promise<boolean> {
  return savedResumeText(userId).then(
    () => true,
    (err) => {
      if (err instanceof InterviewError) return false;
      throw err;
    },
  );
}

export async function startInterview(userId: string, input: StartInterviewInput, userName?: string | null) {
  const { resumeText: uploaded, company, ...setup } = input;
  // The resume is used for this one call and never stored.
  const resumeText = redactContacts(uploaded ?? (await savedResumeText(userId)), userName);

  if (!(await consumeInterviewCredit(userId))) {
    const { isPro } = await getEntitlements(userId);
    throw new InterviewError(
      isPro
        ? "You've used all the mock interviews on this pass. Buy another pass to get more."
        : `Mock interviews are part of Pro (${PRO_PRICE} for 30 days).`,
      402,
    );
  }

  // A claimed interview is returned if nothing comes out of it.
  try {
    let questions: string[];
    try {
      const { data } = await generateJson({
        userId,
        feature: "interview_questions",
        task: "fast",
        systemPrompt: QUESTIONS_SYSTEM_PROMPT,
        userPrompt: buildQuestionsPrompt(setup, resumeText, company && COMPANY_PACKS[company].interviewFocus),
        schema: questionsSchema,
      });
      questions = data.questions;
    } catch (err) {
      if (setup.type === "technical" || !(err instanceof AiUnavailableError)) throw err;
      questions = pickHrQuestions();
    }

    const [row] = await db
      .insert(interviewSessions)
      .values({ userId, ...setup, turns: questions.map((question) => ({ question, answer: null, followUp: false })) })
      .returning({ id: interviewSessions.id });
    return { id: row.id };
  } catch (err) {
    await refundInterviewCredit(userId);
    throw err;
  }
}

export async function getInterview(userId: string, id: string) {
  const [row] = await db
    .select()
    .from(interviewSessions)
    .where(and(eq(interviewSessions.id, id), eq(interviewSessions.userId, userId)))
    .limit(1);
  return row ?? null;
}

async function requireInterview(userId: string, id: string) {
  const row = await getInterview(userId, id);
  if (!row) throw new InterviewError("Interview not found", 404);
  return row;
}

export async function answerQuestion(userId: string, id: string, input: AnswerInput) {
  const row = await requireInterview(userId, id);
  if (row.report) throw new InterviewError("This interview is already finished.", 409);
  if (input.index !== row.answered || !row.turns[input.index]) {
    throw new InterviewError("That question was already answered. Refresh the page.", 409);
  }

  let turns: Turn[] = row.turns.map((t, i) => (i === input.index ? { ...t, answer: input.answer } : t));

  if (canFollowUp(turns, input.index)) {
    if (isShortAnswer(input.answer)) {
      turns = insertFollowUp(turns, input.index, SHORT_ANSWER_FOLLOW_UP);
    } else {
      try {
        const { data } = await generateJson({
          userId,
          feature: "interview_follow_up",
          task: "fast",
          budgetMs: 8_000, // the student is waiting for the next question
          systemPrompt: FOLLOW_UP_SYSTEM_PROMPT,
          userPrompt: buildFollowUpPrompt(setupOf(row), turns[input.index]),
          schema: followUpSchema,
        });
        if (data.followUp) turns = insertFollowUp(turns, input.index, data.followUp);
      } catch (err) {
        // A follow-up is optional; never lose the student's answer over it.
        console.warn("Interview follow-up skipped:", err);
      }
    }
  }

  const saved = await db
    .update(interviewSessions)
    .set({ turns, answered: input.index + 1 })
    .where(and(eq(interviewSessions.id, row.id), eq(interviewSessions.answered, input.index)))
    .returning({ id: interviewSessions.id });
  if (saved.length === 0) throw new InterviewError("That question was already answered. Refresh the page.", 409);

  return { turns, answered: input.index + 1 };
}

export async function finishInterview(userId: string, id: string): Promise<InterviewReport> {
  const row = await requireInterview(userId, id);
  if (row.report) return row.report as unknown as InterviewReport;

  const done = row.turns.slice(0, row.answered);
  if (!done.some((t) => t.answer)) throw new InterviewError("Answer at least one question first.", 400);

  const { data: report } = await generateJson({
    userId,
    feature: "interview_report",
    task: "quality",
    systemPrompt: REPORT_SYSTEM_PROMPT,
    userPrompt: buildReportPrompt(setupOf(row), done),
    schema: interviewReportSchema.refine((r) => r.answers.length === done.length),
  });

  await db
    .update(interviewSessions)
    .set({ report: report as unknown as Record<string, unknown>, turns: done })
    .where(eq(interviewSessions.id, row.id));
  return report;
}

export async function listInterviews(userId: string, limit = 10) {
  const rows = await db
    .select()
    .from(interviewSessions)
    .where(eq(interviewSessions.userId, userId))
    .orderBy(desc(interviewSessions.createdAt))
    .limit(limit);
  return rows.map((r) => ({
    id: r.id,
    ...setupOf(r),
    createdAt: r.createdAt,
    answered: r.answered,
    total: r.turns.length,
    score: (r.report as { overallScore?: number } | null)?.overallScore ?? null,
  }));
}
