import Link from "next/link";
import { auth } from "@/lib/auth";
import { PageHeader } from "@/components/dashboard/page-header";
import { StartTestButton } from "@/components/aptitude/start-test-button";
import { FreeTestNotice } from "@/components/billing/free-test-notice";
import { APTITUDE_SECTIONS, SECTION_IDS, sectionTopics, topicById, WRITTEN_COUNT, TOPICS } from "@/lib/aptitude/bank";
import { MIXED_MIX, mixTotal, SECTION_TEST_SIZE, testTitle, TOPIC_TEST_SIZE } from "@/lib/aptitude/config";
import { getProgress } from "@/services/aptitude.service";

export const metadata = { title: "Aptitude Tests" };

const card = "rounded-2xl border bg-card p-4 sm:p-5";
const outline =
  "inline-flex h-10 items-center justify-center rounded-xl border border-primary/30 bg-card px-4 text-sm font-semibold text-primary outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50";

const percentOf = (t: { correct: number; total: number }) => Math.round((t.correct / t.total) * 100);
const tone = (p: number) => (p >= 70 ? "bg-success" : p >= 40 ? "bg-warning" : "bg-destructive");

export default async function AptitudePage() {
  const session = await auth();
  const { attempts, topics, all } = await getProgress(session!.user!.id);

  // Weakest topics the student has actually tried enough to judge.
  const weak = Object.entries(topics)
    .filter(([, t]) => t.total >= 3 && percentOf(t) < 70)
    .sort((a, b) => percentOf(a[1]) - percentOf(b[1]))
    .slice(0, 3);
  // Oldest first, for the score trend.
  const trend = attempts.slice(0, 12).reverse();

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Practice" title="Aptitude Tests">
        {TOPICS.length} topics across {SECTION_IDS.length} sections: fresh number and reasoning questions every time, plus {WRITTEN_COUNT} written
        ones. Timed at one minute a question, with explanations.
      </PageHeader>
      <FreeTestNotice userId={session!.user!.id} />

      <div className="grid gap-5 lg:grid-cols-2">
        <section className={card} aria-label="Your progress">
          <h2 className="font-heading text-base font-semibold">Your progress</h2>
          {attempts.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Take a test and your accuracy, trend and weak topics appear here.</p>
          ) : (
            <>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                {[
                  ["Tests", attempts.length],
                  ["Questions", all.total],
                  ["Accuracy", `${percentOf(all)}%`],
                ].map(([term, value]) => (
                  <div key={term} className="rounded-xl bg-background p-3">
                    <dt className="text-xs text-muted-foreground">{term}</dt>
                    <dd className="font-heading text-2xl font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-xs text-muted-foreground">Recent scores</p>
              <div className="mt-1 flex h-20 items-end gap-1.5" role="img" aria-label={`Recent scores: ${trend.map((a) => `${a.percent}%`).join(", ")}`}>
                {trend.map((a) => (
                  <Link
                    key={a.id}
                    href={`/dashboard/aptitude/${a.id}`}
                    title={`${testTitle(a.kind)}: ${a.percent}%`}
                    className={`w-full max-w-8 rounded-t ${tone(a.percent)}`}
                    style={{ height: `${Math.max(6, a.percent)}%` }}
                  />
                ))}
              </div>
            </>
          )}
        </section>

        <section className={card}>
          <h2 className="font-heading text-base font-semibold">Work on these</h2>
          {weak.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              {attempts.length === 0 ? "Not sure where to start? Take the mixed test first." : "No weak topic yet: every topic you tried is at 70% or more."}
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {weak.map(([id, t]) => (
                <li key={id} className="flex items-center justify-between gap-3 rounded-xl bg-background p-3 text-sm">
                  <span>
                    <span className="block font-semibold">{topicById(id)?.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {t.correct} of {t.total} correct ({percentOf(t)}%)
                    </span>
                  </span>
                  <Link href={`/dashboard/aptitude/topics/${id}`} className={outline}>
                    Practise
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold">Full tests</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {["mixed", ...SECTION_IDS].map((kind) => {
            const size = kind === "mixed" ? mixTotal(MIXED_MIX) : SECTION_TEST_SIZE;
            return (
              <div key={kind} className={`${card} flex flex-col`}>
                <h3 className="font-heading text-base font-semibold">
                  {kind === "mixed" ? "Mixed" : APTITUDE_SECTIONS[kind as keyof typeof APTITUDE_SECTIONS]}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {size} questions · {size} min
                </p>
                <div className="mt-auto pt-4">
                  <StartTestButton kind={kind} />
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-sm text-muted-foreground">
          Preparing for one company?{" "}
          <Link href="/dashboard/companies" className="font-semibold text-primary hover:underline">
            Take its mock tests in Company Prep →
          </Link>
        </p>
      </section>

      {SECTION_IDS.map((section) => (
        <section key={section} className="space-y-3">
          <h2 className="font-heading text-lg font-semibold">
            {APTITUDE_SECTIONS[section]} <span className="text-sm font-normal text-muted-foreground">· {sectionTopics(section).length} topics</span>
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {sectionTopics(section).map((topic) => {
              const t = topics[topic.id];
              const count = topic.items ? Math.min(topic.items.length, TOPIC_TEST_SIZE) : TOPIC_TEST_SIZE;
              return (
                <li key={topic.id}>
                  <Link
                    href={`/dashboard/aptitude/topics/${topic.id}`}
                    className="block h-full rounded-2xl border bg-card p-4 outline-none transition-colors hover:border-primary/40 focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className="block text-sm font-semibold">{topic.name}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {topic.items ? `${topic.items.length} questions` : "New questions every time"} · {count} per set
                    </span>
                    <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-muted">
                      {t && <span className={`block h-full ${tone(percentOf(t))}`} style={{ width: `${percentOf(t)}%` }} />}
                    </span>
                    <span className="mt-1.5 block text-xs text-muted-foreground">{t ? `${percentOf(t)}% accuracy` : "Not tried yet"}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {attempts.length > 0 && (
        <section className={card}>
          <h2 className="font-heading text-base font-semibold">Recent tests</h2>
          <ul className="mt-3 divide-y">
            {attempts.slice(0, 8).map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0 text-sm">
                  <p className="font-semibold">{testTitle(a.kind)}</p>
                  <p className="text-xs text-muted-foreground">
                    {a.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" })} · {a.score}/{a.total} (
                    {a.percent}%)
                  </p>
                </div>
                <Link href={`/dashboard/aptitude/${a.id}`} className={outline}>
                  Review
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
