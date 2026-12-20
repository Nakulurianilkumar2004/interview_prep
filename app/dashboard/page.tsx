import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Calculator,
  Check,
  Code2,
  FileText,
  Mic,
  ScanSearch,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";
import { Sparkline } from "@/components/dashboard/art";
import { RangeSelect } from "@/components/dashboard/range-select";
import { auth } from "@/lib/auth";
import { TONES, type Tone } from "@/lib/dashboard/tones";
import {
  getCareerSnapshot,
  getDsaWeek,
  getNextProblemSlug,
  getRequestDsaStats,
  getActivity,
  getRequestDueRevisions,
  getRequestEntitlements,
  getRequestProblems,
  getStartedSteps,
} from "@/services/dashboard.service";

export const metadata = { title: "Overview" };

const IST = "Asia/Kolkata";
const CARD = "rounded-2xl border bg-card p-5 shadow-sm sm:p-6";
const NAVY = "rounded-2xl bg-[#1f2a47] text-white";
const WHITE_BUTTON =
  "inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-bold text-[#111827] outline-none hover:bg-slate-100 focus-visible:ring-3 focus-visible:ring-[#a99cf5]";
const FOCUS = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

const TOOLKIT: { title: string; detail: string; href: string; icon: LucideIcon }[] = [
  { title: "Resume Builder", detail: "Build a resume ATS can read", href: "/dashboard/builder", icon: FileText },
  { title: "ATS Analyzer", detail: "Score it against your target role", href: "/dashboard/ats", icon: ScanSearch },
  { title: "Mock Interview", detail: "Practise with AI feedback", href: "/dashboard/interview", icon: Mic },
  { title: "Company Prep", detail: "Rounds and practice by company", href: "/dashboard/companies", icon: Building2 },
];

const PATHS: { icon: LucideIcon; tone: Tone; bar: string }[] = [
  { icon: Code2, tone: "violet", bar: "bg-primary" },
  { icon: Calculator, tone: "green", bar: "bg-[#22c55e]" },
  { icon: Target, tone: "blue", bar: "bg-[#3b82f6]" },
];

function CardTitle({ id, children, aside }: { id: string; children: string; aside?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 id={id} className="text-lg font-semibold">
        {children}
      </h2>
      {aside && <span className="text-xs font-medium text-muted-foreground">{aside}</span>}
    </div>
  );
}

function Bar({ value, className = "bg-primary" }: { value: number; className?: string }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
      <div className={`h-full rounded-full ${className}`} style={{ width: `${value}%` }} />
    </div>
  );
}

const percent = (part: number, whole: number) => (whole ? Math.min(100, Math.round((part / whole) * 100)) : 0);

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const range = (await searchParams).range === "30" ? 30 : 7;
  const session = await auth();
  const userId = session!.user!.id;

  const plan = getRequestEntitlements(userId);
  const [dsa, due, week, nextSlug, steps, problems, career, activity] = await Promise.all([
    getRequestDsaStats(userId),
    getRequestDueRevisions(userId),
    getDsaWeek(userId),
    plan.then((p) => getNextProblemSlug(userId, p.isPro)),
    getStartedSteps(userId),
    getRequestProblems(),
    getCareerSnapshot(userId),
    getActivity(userId, range),
  ]);

  const now = new Date();
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: IST }).format(now));
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = session?.user?.name?.split(/\s+/)[0];

  // Topic progress, most-practised first, then sheet order.
  const totals = new Map<string, number>();
  for (const p of problems) totals.set(p.pattern, (totals.get(p.pattern) ?? 0) + 1);
  const topics = [...totals]
    .map(([name, total]) => {
      const solved = Math.min(dsa.solvedByPattern[name] ?? 0, total);
      return { name, total, solved, value: percent(solved, total) };
    })
    .sort((a, b) => Number(b.solved > 0 && b.solved < b.total) - Number(a.solved > 0 && a.solved < a.total) || b.value - a.value)
    .slice(0, 3);

  const next = problems.find((p) => p.slug === nextSlug);
  const nextTopicTotal = next ? (totals.get(next.pattern) ?? 0) : 0;
  const nextTopicSolved = next ? Math.min(dsa.solvedByPattern[next.pattern] ?? 0, nextTopicTotal) : 0;
  const sheet = percent(dsa.solvedCount, problems.length);
  const solvedToday = week.some((d) => d.today && d.active);

  const tasks = [
    { label: "Solve one DSA problem today", href: nextSlug ? `/dashboard/dsa/${nextSlug}` : "/dashboard/dsa", done: solvedToday },
    due.length > 0
      ? { label: `Revise ${due.length} problem${due.length === 1 ? "" : "s"}`, href: "/dashboard/dsa", done: false }
      : { label: "Try a mock interview", href: "/dashboard/interview", done: steps.interviewed },
    { label: "Check your resume", href: "/dashboard/ats", done: steps.scanned },
  ];
  const done = tasks.filter((t) => t.done).length;

  const sum = (days: number[]) => days.reduce((a, b) => a + b, 0);
  const recent = (days: number[], empty: string) => (sum(days) > 0 ? `↑ ${sum(days)} in last ${range} days` : empty);

  const stats: { label: string; value: string | number; note: string; days: number[]; href: string }[] = [
    {
      label: "Problems solved",
      value: dsa.solvedCount,
      note: recent(activity.solved, `of ${problems.length} on the sheet`),
      days: activity.solved,
      href: "/dashboard/dsa",
    },
    {
      label: "Resume score",
      value: career.resumeScore === null ? "—" : `${career.resumeScore}%`,
      note: career.resumeScore === null
          ? "Run your first AI scan"
          : activity.scoreChange !== null && activity.scoreChange > 0
            ? `↑ +${activity.scoreChange} points`
            : "From your latest scan",
      days: activity.scans,
      href: "/dashboard/ats",
    },
    {
      label: "Mock interviews",
      value: career.interviewCount,
      note: recent(activity.interviews, `None in last ${range} days`),
      days: activity.interviews,
      href: "/dashboard/interview",
    },
    {
      label: "Learning streak",
      value: `${dsa.currentStreak} day${dsa.currentStreak === 1 ? "" : "s"}`,
      note: `Longest: ${dsa.longestStreak}`,
      days: activity.solved.map((n) => Math.min(n, 1)),
      href: "/dashboard/dsa",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">Your learning workspace</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight break-words sm:text-3xl">
            {greeting}
            {firstName ? `, ${firstName}` : ""}.
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Stay consistent. Build your expertise. Move closer to your career goals.</p>
        </div>
        <a href="#today" className={`hidden h-10 items-center rounded-lg border bg-card px-5 text-sm font-medium hover:bg-muted sm:inline-flex ${FOCUS}`}>
          My learning plan ↗
        </a>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className={`${NAVY} flex flex-wrap items-center gap-6 p-5 sm:p-8`}>
          <div className="min-w-0 flex-1 basis-72">
            <p className="text-xs font-semibold tracking-widest text-slate-300 uppercase">Continue learning</p>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">{next?.title ?? "DSA practice"}</h2>
            <p className="mt-1 text-sm text-slate-300">
              {next ? `${next.pattern} · ${nextTopicSolved} of ${nextTopicTotal} solved` : "Open the sheet to choose your next problem."}
            </p>
            {next && (
              <div className="mt-5 flex max-w-xl items-center gap-4">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/15" aria-hidden>
                  <div className="h-full rounded-full bg-[#a99cf5]" style={{ width: `${percent(nextTopicSolved, nextTopicTotal)}%` }} />
                </div>
                <span className="shrink-0 text-xs tabular-nums text-slate-300">{percent(nextTopicSolved, nextTopicTotal)}% complete</span>
              </div>
            )}
            <Link href={tasks[0].href} className={`mt-6 ${WHITE_BUTTON}`}>
              {dsa.solvedCount > 0 ? "Resume learning" : "Start learning"} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <p className="-mt-2 text-sm text-slate-300 sm:hidden">{sheet}% of the DSA sheet solved</p>
          <div className="relative hidden size-40 shrink-0 place-items-center sm:grid">
            <svg viewBox="0 0 160 160" className="absolute inset-0 -rotate-90" aria-hidden>
              <circle cx="80" cy="80" r="72" fill="none" strokeWidth="11" className="stroke-white/15" />
              <circle cx="80" cy="80" r="72" fill="none" strokeWidth="11" pathLength="100" strokeLinecap={sheet > 0 ? "round" : "butt"} strokeDasharray={`${sheet} 100`} className="stroke-[#a99cf5]" />
            </svg>
            <p className="relative text-center">
              <span className="block text-3xl font-bold tabular-nums">{sheet}%</span>
              <span className="block text-xs text-slate-300">DSA sheet</span>
            </p>
          </div>
        </section>

        <section className={`${CARD} scroll-mt-24`} aria-labelledby="today">
          <CardTitle id="today">Today&apos;s learning plan</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            {done} of {tasks.length} tasks completed
          </p>
          <div className="mt-3">
            <Bar value={percent(done, tasks.length)} />
          </div>
          <ul className="mt-3">
            {tasks.map((task) => (
              <li key={task.label}>
                <Link href={task.href} className={`flex items-center gap-3 rounded-lg py-2.5 text-sm hover:bg-muted ${FOCUS}`}>
                  <span
                    className={`grid size-5.5 shrink-0 place-items-center rounded-full border ${
                      task.done ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40"
                    }`}
                  >
                    {task.done && <Check className="size-3.5" aria-hidden />}
                  </span>
                  <span>
                    {task.label}
                    {task.done && <span className="sr-only"> (done)</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section aria-labelledby="performance" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="performance" className="text-xl font-semibold">
            Performance overview
          </h2>
          <RangeSelect days={range} />
        </div>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-5">
          {stats.map((s) => (
            <Link key={s.label} href={s.href} className={`flex items-center justify-between gap-3 rounded-2xl border bg-card p-4 shadow-sm hover:border-primary/40 sm:p-5 ${FOCUS}`}>
              <span className="min-w-0">
                <span className="block text-[13px] text-muted-foreground">{s.label}</span>
                <span className="mt-1 block text-2xl font-bold tabular-nums sm:text-3xl">{s.value}</span>
                <span className={`mt-1 block text-xs ${s.note.startsWith("↑") ? "text-emerald-700 dark:text-emerald-300" : "text-muted-foreground"}`}>{s.note}</span>
              </span>
              <Sparkline days={s.days} className="hidden h-16 w-24 shrink-0 text-primary/80 sm:block" />
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.05fr)]">
        <section className={CARD} aria-labelledby="paths">
          <CardTitle
            id="paths"
            aside={
              <Link href="/dashboard/dsa" className="font-medium text-primary hover:underline">
                View all →
              </Link>
            }
          >
            My learning paths
          </CardTitle>
          <ul className="mt-3 space-y-2">
            {topics.map((t, i) => {
              const style = PATHS[i % PATHS.length];
              return (
                <li key={t.name}>
                  <Link href="/dashboard/dsa" className={`flex items-center gap-4 rounded-lg py-2 hover:bg-muted ${FOCUS}`}>
                    <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${TONES[style.tone].tile}`}>
                      <style.icon className={`size-5 ${TONES[style.tone].icon}`} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{t.name}</span>
                      <span className="mb-1.5 block text-xs text-muted-foreground">
                        {t.solved} of {t.total} problems
                      </span>
                      <span className="flex items-center gap-3">
                        <span className="flex-1">
                          <Bar value={t.value} className={style.bar} />
                        </span>
                        <span className="text-xs tabular-nums">{t.value}%</span>
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={CARD} aria-labelledby="toolkit">
          <CardTitle id="toolkit">Career toolkit</CardTitle>
          <ul className="mt-3 space-y-1">
            {TOOLKIT.map((tool) => (
              <li key={tool.href}>
                <Link href={tool.href} className={`flex items-center gap-4 rounded-lg py-2.5 hover:bg-muted ${FOCUS}`}>
                  <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent text-primary">
                    <tool.icon className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{tool.title}</span>
                    <span className="block text-xs text-muted-foreground">{tool.detail}</span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-primary" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-col gap-5 lg:col-span-2 xl:col-span-1">
          <section className={CARD} aria-labelledby="revision">
            <CardTitle id="revision" aside={due.length > 0 ? `${due.length} due` : undefined}>
              Due for revision
            </CardTitle>
            {due.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">Nothing due. Solved problems return here on a schedule.</p>
            ) : (
              <ul className="mt-2">
                {due.slice(0, 3).map((p) => (
                  <li key={p.id}>
                    <Link href={`/dashboard/dsa/${p.slug}`} className={`flex gap-3 rounded-lg py-2 hover:bg-muted ${FOCUS}`}>
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-hidden />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">{p.title}</span>
                        <span className="block text-xs text-muted-foreground">{p.pattern}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={`${NAVY} flex-1 p-6`}>
            <p className="flex items-center gap-2 text-xs font-semibold tracking-widest text-slate-300 uppercase">
              <Sparkles className="size-4" aria-hidden /> AI mock interview
            </p>
            <h2 className="mt-3 text-xl font-bold">Your next career milestone.</h2>
            <Link href="/dashboard/interview" className={`mt-4 ${WHITE_BUTTON}`}>
              Start an interview <ArrowRight className="size-4" aria-hidden />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
