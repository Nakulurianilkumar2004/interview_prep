import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, X } from "lucide-react";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { PageHeader } from "@/components/dashboard/page-header";
import { StartTestButton } from "@/components/aptitude/start-test-button";
import { FreeTestNotice } from "@/components/billing/free-test-notice";
import { TestRunner } from "@/components/aptitude/test-runner";
import { APTITUDE_SECTIONS, topicByName } from "@/lib/aptitude/bank";
import { parseKind, testTitle } from "@/lib/aptitude/config";
import { grade } from "@/lib/aptitude/grade";
import { getAttempt, secondsLeft } from "@/services/aptitude.service";

export const metadata = { title: "Aptitude test" };

export default async function AttemptPage({ params }: PageProps<"/dashboard/aptitude/[id]">) {
  const { id } = await params;
  const session = await auth();
  const attempt = z.string().uuid().safeParse(id).success ? await getAttempt(session!.user!.id, id) : null;
  if (!attempt) notFound();

  const title = testTitle(attempt.kind);

  if (!attempt.finishedAt) {
    return (
      <div className="space-y-5">
        <PageHeader plain eyebrow="Aptitude" title={title} />
        <TestRunner
          id={attempt.id}
          // Answers and explanations stay on the server until the test is submitted.
          questions={attempt.questions.map(({ section, topic, text, options }) => ({ section, topic, text, options }))}
          secondsLeft={secondsLeft(attempt)}
        />
      </div>
    );
  }

  const answers = attempt.answers ?? [];
  const { score, sections } = grade(attempt.questions, answers);
  // Topics where something was missed, to practise next.
  const missed = [...new Set(attempt.questions.filter((q, i) => answers[i] !== q.answer).map((q) => q.topic))]
    .flatMap((name) => topicByName(name) ?? [])
    .slice(0, 6);
  const isMock = parseKind(attempt.kind)?.type === "company";

  return (
    <div className="space-y-5">
      <PageHeader plain eyebrow="Aptitude" title={`${title}: result`}>Read the explanations for the ones you missed.</PageHeader>
      <FreeTestNotice userId={session!.user!.id} />

      <section className="flex flex-col gap-4 rounded-2xl bg-linear-to-br from-[#2b1d72] via-[#4a2fb8] to-[#3b2699] p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="font-heading text-4xl font-bold">
            {score} <span className="text-xl text-violet-200">/ {attempt.total}</span>
          </p>
          <ul className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
            {Object.entries(sections).map(([name, s]) => (
              <li key={name} className="rounded-full bg-violet-500/30 px-3 py-1.5">
                {APTITUDE_SECTIONS[name as keyof typeof APTITUDE_SECTIONS]}: {s.correct}/{s.total}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap gap-2">
          <StartTestButton
            kind={attempt.kind}
            label={isMock ? "Retake this mock" : "Try a new set"}
            className="inline-flex h-11 items-center rounded-xl bg-white px-4 text-sm font-semibold text-violet-950 disabled:opacity-50"
          />
          <Link href="/dashboard/aptitude" className="inline-flex h-11 items-center rounded-xl border border-white/30 px-4 text-sm font-semibold">
            All tests
          </Link>
        </div>
      </section>

      {missed.length > 0 && (
        <section className="rounded-2xl border bg-card p-4 sm:p-5">
          <h2 className="font-heading text-base font-semibold">Practise what you missed</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {missed.map((topic) => (
              <Link
                key={topic.id}
                href={`/dashboard/aptitude/topics/${topic.id}`}
                className="rounded-full border px-4 py-2 text-sm font-medium hover:border-primary/40"
              >
                {topic.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <ol className="space-y-3">
        {attempt.questions.map((q, i) => {
          const chosen = answers[i] ?? null;
          const right = chosen === q.answer;
          return (
            <li key={i} className="rounded-2xl border bg-card p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ${right ? "bg-success/15 text-success" : "bg-destructive/10 text-destructive"}`}>
                  {right ? <Check className="size-3.5" aria-label="Correct" /> : <X className="size-3.5" aria-label="Wrong" />}
                </span>
                <div className="min-w-0 space-y-1.5 text-sm">
                  <p className="font-semibold wrap-break-word whitespace-pre-wrap">
                    {i + 1}. {q.text}
                  </p>
                  <p className="text-muted-foreground">Your answer: {chosen === null ? "Skipped" : q.options[chosen]}</p>
                  {!right && <p className="font-medium text-success">Correct answer: {q.options[q.answer]}</p>}
                  <p className="text-muted-foreground">{q.explanation}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
