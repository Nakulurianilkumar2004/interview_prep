import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ChevronDown, Circle } from "lucide-react";
import { auth } from "@/lib/auth";
import { PageHeader } from "@/components/dashboard/page-header";
import { StartTestButton } from "@/components/aptitude/start-test-button";
import { FreeTestNotice } from "@/components/billing/free-test-notice";
import { APTITUDE_SECTIONS, SECTION_IDS, topicById } from "@/lib/aptitude/bank";
import { mixTotal } from "@/lib/aptitude/config";
import { COMPANY_PACKS, isCompanyId, MOCKS_PER_COMPANY } from "@/lib/prep/companies";
import { getProgress } from "@/services/aptitude.service";
import { getPracticeProblems } from "@/services/prep.service";

export async function generateMetadata({ params }: PageProps<"/dashboard/companies/[slug]">) {
  const { slug } = await params;
  return { title: isCompanyId(slug) ? `${COMPANY_PACKS[slug].name} prep` : "Company Prep" };
}

const card = "scroll-mt-24 rounded-2xl border bg-card p-4 sm:p-6";
const LEVELS = [
  ["EASY", "Warm-up"],
  ["MEDIUM", "Core"],
  ["HARD", "Stretch"],
] as const;
const JUMP = [
  ["rounds", "Rounds"],
  ["mocks", "Mock tests"],
  ["topics", "Topics"],
  ["coding", "Coding"],
  ["interview", "Interview"],
] as const;

export default async function CompanyPage({ params }: PageProps<"/dashboard/companies/[slug]">) {
  const { slug } = await params;
  if (!isCompanyId(slug)) notFound();
  const pack = COMPANY_PACKS[slug];
  const session = await auth();
  const userId = session!.user!.id;
  const [problems, { best, topics }] = await Promise.all([getPracticeProblems(userId, pack.practice), getProgress(userId)]);

  const solved = problems.filter((p) => p.solved).length;
  const mocks = Array.from({ length: MOCKS_PER_COMPANY }, (_, i) => `${slug}-${i + 1}`);
  const taken = mocks.filter((m) => m in best).length;
  const size = mixTotal(pack.mix);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Company prep" title={`${pack.name} prep`}>{pack.summary}</PageHeader>
      <FreeTestNotice userId={session!.user!.id} />

      <dl className="grid grid-cols-3 gap-3">
        {[
          ["Mock tests", `${taken}/${MOCKS_PER_COMPANY}`],
          ["Coding solved", `${solved}/${problems.length}`],
          ["Best mock", taken ? `${Math.max(...mocks.map((m) => best[m] ?? 0))}%` : "—"],
        ].map(([term, value]) => (
          <div key={term} className="rounded-2xl border bg-card p-3 sm:p-4">
            <dt className="text-xs text-muted-foreground">{term}</dt>
            <dd className="font-heading text-xl font-bold sm:text-2xl">{value}</dd>
          </div>
        ))}
      </dl>

      <nav aria-label="On this page" className="flex flex-wrap gap-2">
        {JUMP.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="rounded-full border bg-card px-4 py-2 text-sm font-medium hover:border-primary/40">
            {label}
          </a>
        ))}
      </nav>

      <section id="rounds" className={card}>
        <h2 className="font-heading text-lg font-semibold">How hiring usually works</h2>
        <ol className="mt-4 space-y-4">
          {pack.rounds.map((round, i) => (
            <li key={round.name} className="flex gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground">{i + 1}</span>
              <div className="text-sm">
                <p className="font-semibold">{round.name}</p>
                <p className="text-muted-foreground">{round.detail}</p>
                <p className="mt-1">
                  <span className="font-semibold text-primary">Tip:</span> {round.tip}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-4 border-t pt-3 text-xs text-muted-foreground">
          Summarised from public preparation guides in December 2026. Rounds change between drives, so check your drive notice.
        </p>
      </section>

      <section id="mocks" className={card}>
        <h2 className="font-heading text-lg font-semibold">Mock tests</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {size} questions in {size} minutes: {SECTION_IDS.map((s) => `${pack.mix[s]} ${APTITUDE_SECTIONS[s].toLowerCase()}`).join(", ")}. Our own
          practice sets, not {pack.name} papers.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {mocks.map((kind, i) => (
            <li key={kind} className="rounded-xl border bg-background p-4">
              <p className="text-sm font-semibold">Mock test {i + 1}</p>
              <p className="mt-1 mb-3 text-xs text-muted-foreground">{kind in best ? `Best ${best[kind]}%` : "Not taken"}</p>
              <StartTestButton kind={kind} label={kind in best ? "Retake" : "Start"} />
            </li>
          ))}
        </ul>
      </section>

      <section id="topics" className={card}>
        <h2 className="font-heading text-lg font-semibold">Practise these topics first</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {pack.focus.map((id) => {
            const mine = topics[id];
            return (
              <li key={id}>
                <Link href={`/dashboard/aptitude/topics/${id}`} className="block rounded-xl border bg-background p-3 text-sm hover:border-primary/40">
                  <span className="block font-semibold">{topicById(id)?.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {mine ? `${Math.round((mine.correct / mine.total) * 100)}% accuracy` : "Not tried yet"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="coding" className={card}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-heading text-lg font-semibold">Coding practice</h2>
          <p className="text-sm font-medium text-muted-foreground">
            {solved} of {problems.length} solved
          </p>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Picked to match this style of test. These are not questions {pack.name} has asked.</p>
        <div className="mt-4 grid gap-6 lg:grid-cols-3">
          {LEVELS.map(([level, label]) => {
            const group = problems.filter((p) => p.difficulty === level);
            if (group.length === 0) return null;
            return (
              <div key={level}>
                <h3 className="text-sm font-semibold">
                  {label} <span className="font-normal text-muted-foreground">· {group.length}</span>
                </h3>
                <ul className="mt-2 divide-y">
                  {group.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/dashboard/dsa/${p.slug}`} className="flex items-center gap-2.5 py-2.5 text-sm hover:text-primary">
                        {p.solved ? (
                          <CheckCircle2 className="size-4 shrink-0 text-success" aria-label="Solved" />
                        ) : (
                          <Circle className="size-4 shrink-0 text-muted-foreground" aria-label="Not solved" />
                        )}
                        <span className="min-w-0 font-medium">{p.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section id="interview" className={card}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-lg font-semibold">Interview questions</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Common fresher questions to prepare, with what a good answer covers. Say yours aloud before opening.
            </p>
          </div>
          <Link
            href={`/dashboard/interview?company=${slug}`}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
          >
            Start a mock interview
          </Link>
        </div>
        <ul className="mt-4 space-y-2">
          {pack.questions.map((item) => (
            <li key={item.question}>
              <details className="group rounded-xl border bg-background">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-3.5 text-sm font-semibold">
                  {item.question}
                  <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <p className="border-t p-3.5 text-sm leading-relaxed text-muted-foreground">{item.pointers}</p>
              </details>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
