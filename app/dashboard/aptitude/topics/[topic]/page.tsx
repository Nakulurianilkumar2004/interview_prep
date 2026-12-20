import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lightbulb } from "lucide-react";
import { auth } from "@/lib/auth";
import { PageHeader } from "@/components/dashboard/page-header";
import { StartTestButton } from "@/components/aptitude/start-test-button";
import { FreeTestNotice } from "@/components/billing/free-test-notice";
import { APTITUDE_SECTIONS, seededRng, topicById, topicQuestions } from "@/lib/aptitude/bank";
import { TOPIC_TEST_SIZE } from "@/lib/aptitude/config";
import { getProgress } from "@/services/aptitude.service";

export async function generateMetadata({ params }: PageProps<"/dashboard/aptitude/topics/[topic]">) {
  const { topic } = await params;
  return { title: topicById(topic)?.name ?? "Aptitude topic" };
}

export default async function TopicPage({ params }: PageProps<"/dashboard/aptitude/topics/[topic]">) {
  const { topic: id } = await params;
  const topic = topicById(id);
  if (!topic) notFound();

  const session = await auth();
  const { topics } = await getProgress(session!.user!.id);
  const mine = topics[topic.id];
  // Always the same two, so students can come back to them.
  const examples = topicQuestions(seededRng(1), topic, 2);
  const size = topic.items ? Math.min(topic.items.length, TOPIC_TEST_SIZE) : TOPIC_TEST_SIZE;

  return (
    <div className="space-y-6">
      <Link href="/dashboard/aptitude" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> All topics
      </Link>
      <PageHeader plain eyebrow="Aptitude" title={topic.name}>{APTITUDE_SECTIONS[topic.section]}</PageHeader>
      <FreeTestNotice userId={session!.user!.id} />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
        <div className="space-y-5">
          <section className="rounded-2xl border bg-card p-4 sm:p-6">
            <h2 className="flex items-center gap-2 font-heading text-lg font-semibold">
              <Lightbulb className="size-5 text-warning" aria-hidden /> Remember
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
              {topic.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border bg-card p-4 sm:p-6">
            <h2 className="font-heading text-lg font-semibold">Worked examples</h2>
            <ol className="mt-3 space-y-3">
              {examples.map((q, i) => (
                <li key={i} className="rounded-xl bg-background p-4 text-sm">
                  <p className="font-semibold whitespace-pre-wrap">{q.text}</p>
                  <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                    {q.options.map((o) => (
                      <li key={o} className="rounded-lg border bg-card px-3 py-2">
                        {o}
                      </li>
                    ))}
                  </ul>
                  <details className="mt-3">
                    <summary className="cursor-pointer font-semibold text-primary">Show the answer</summary>
                    <p className="mt-2 font-medium text-success">{q.options[q.answer]}</p>
                    <p className="text-muted-foreground">{q.explanation}</p>
                  </details>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section className="rounded-2xl bg-linear-to-br from-[#2b1d72] via-[#4a2fb8] to-[#3b2699] p-5 text-white">
          <h2 className="font-heading text-base font-semibold">Practice set</h2>
          <p className="mt-2 text-sm text-violet-100/90">
            {size} questions in {size} minutes.
          </p>
          <p className="mt-1 text-sm text-violet-100/90">
            {mine ? `So far: ${mine.correct} of ${mine.total} correct.` : "You haven't tried this topic yet."}
          </p>
          <div className="mt-4">
            <StartTestButton
              kind={`t-${topic.id}`}
              label="Start practice"
              className="inline-flex h-11 items-center rounded-xl bg-white px-5 text-sm font-semibold text-violet-950 disabled:opacity-50"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
