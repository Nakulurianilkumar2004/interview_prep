import { test } from "node:test";
import assert from "node:assert/strict";
import { INTERVIEW_ROLES, MAIN_QUESTIONS, POPULAR_ROLES, ROLE_GROUPS, pickHrQuestions } from "../lib/interview/config";
import { canFollowUp, insertFollowUp, redactContacts, resumeToText, type Turn } from "../lib/interview/flow";
import { interviewReportSchema, questionsSchema } from "../lib/ai/schemas/interview";
import { EMPTY_RESUME } from "../lib/builder/types";

const turn = (answer: string | null, followUp = false): Turn => ({ question: "q", answer, followUp });

test("HR round opens and closes the same way without repeats", () => {
  const picked = pickHrQuestions();
  assert.equal(picked.length, MAIN_QUESTIONS);
  assert.equal(new Set(picked).size, MAIN_QUESTIONS);
  assert.equal(picked[0], "Tell me about yourself.");
  assert.equal(picked.at(-1), "Do you have any questions for us?");
});

test("follow-ups only come after the second and fourth main questions", () => {
  const main = [turn("a"), turn("b"), turn("c"), turn("d")];
  assert.deepEqual(main.map((_, i) => canFollowUp(main, i)), [false, true, false, true]);
  assert.equal(canFollowUp([turn("a"), turn("")], 1), false);
  // An inserted follow-up does not shift which main question counts as fourth.
  const withExtra = [turn("a"), turn("b"), turn("x", true), turn("c"), turn("d")];
  assert.equal(canFollowUp(withExtra, 2), false);
  assert.equal(canFollowUp(withExtra, 4), true);
});

test("a follow-up is asked straight after its question", () => {
  const turns = insertFollowUp([turn("a"), { ...turn(null), question: "next" }], 0, "why?");
  assert.deepEqual(turns.map((t) => t.question), ["q", "why?", "next"]);
  assert.equal(turns[1].followUp, true);
});

test("contact details never reach the AI", () => {
  const text = resumeToText({
    ...EMPTY_RESUME,
    contact: { ...EMPTY_RESUME.contact, name: "Asha", email: "asha@example.com", phone: "9000000000" },
    summary: "Final year student",
  });
  assert.equal(text.includes("Asha"), false);
  assert.equal(text.includes("9000000000"), false);
  assert.match(text, /Final year student/);
});

test("AI output is trimmed and clamped, and short question lists are rejected", () => {
  const report = interviewReportSchema.parse({
    overallScore: "140",
    summary: "x".repeat(2000),
    strengths: [],
    improvements: [],
    answers: [{ score: 7.6, feedback: "ok", betterAnswer: "ok" }],
  });
  assert.equal(report.overallScore, 100);
  assert.equal(report.summary.length, 800);
  assert.equal(report.answers[0].score, 8);
  assert.equal(questionsSchema.safeParse({ questions: ["one"] }).success, false);
});

test("uploaded resumes are stripped of contact details but keep dates", () => {
  const out = redactContacts(
    "ASHA RAO asha.rao@example.com +91 90000 00000 https://x.example/me github.com/asha B.Tech 2022 - 2026, CGPA 8.4",
    "Asha Rao",
  );
  for (const secret of ["ASHA", "example.com", "90000", "x.example", "github.com"]) assert.equal(out.includes(secret), false, secret);
  assert.match(out, /2022 - 2026, CGPA 8\.4/);
});

test("every role is listed in exactly one group and fits the database column", () => {
  const grouped = ROLE_GROUPS.flatMap((g) => g.roles);
  assert.deepEqual([...grouped].sort(), Object.keys(INTERVIEW_ROLES).sort());
  assert.ok(Object.keys(INTERVIEW_ROLES).every((key) => key.length <= 50));
  assert.ok(POPULAR_ROLES.every((r) => r in INTERVIEW_ROLES));
});
