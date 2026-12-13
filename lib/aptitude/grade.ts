import type { Question } from "./bank";

/** null means the question was skipped. */
export function grade(questions: Question[], answers: (number | null)[]) {
  const sections = new Map<string, { correct: number; total: number }>();
  let score = 0;
  questions.forEach((q, i) => {
    const s = sections.get(q.section) ?? { correct: 0, total: 0 };
    s.total++;
    if (answers[i] === q.answer) {
      s.correct++;
      score++;
    }
    sections.set(q.section, s);
  });
  return { score, sections: Object.fromEntries(sections) };
}
