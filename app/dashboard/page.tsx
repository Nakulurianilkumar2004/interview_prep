import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Calculator,
  Calendar,
  Check,
  ChevronRight,
  Code2,
  FileText,
  Flame,
  Mic,
  RotateCcw,
  ScanSearch,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";
import { LaptopArt, RobotArt, Sparkline } from "@/components/dashboard/art";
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
const CARD = "rounded-2xl border bg-card p-5 shadow-sm";
const FOCUS = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

const TOOLKIT: { title: string; detail: string; href: string; icon: LucideIcon }[] = [
  { title: "Resume Builder", detail: "Build a resume ATS can read", href: "/dashboard/builder", icon: FileText },
  { title: "ATS Analyzer", detail: "Score it against your target role", href: "/dashboard/ats", icon: ScanSearch },
  { title: "Mock Interview", detail: "Practise with AI feedback", href: "/dashboard/interview", icon: Mic },
  { title: "Company Prep", detail: "Rounds and practice by company", href: "/dashboard/companies", icon: Building2 },
];

const PATHS: { icon: LucideIcon; tone: Tone; bar: string }[] = [
  { icon: Code2, tone: "violet", bar: "bg-[#6d4ee8]" },
  { icon: Calculator, tone: "green", bar: "bg-[#22c55e]" },
  { icon: Target, tone: "blue", bar: "bg-[#3b82f6]" },
];

function CardTitle({ id, icon: Icon, children, aside }: { id: string; icon: LucideIcon; children: string; aside?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2.5">
      <Icon className="size-5 shrink-0 text-primary" aria-hidden />
      <h2 id={id} className="font-heading text-lg font-bold">
        {children}
      </h2>
      {aside && <span className="ml-auto text-xs font-medium text-muted-foreground">{aside}</span>}
    </div>
  );
}

function Bar({ value, className = "bg-linear-to-r from-[#6f50e9] to-[#a589fa]" }: { value: number; className?: string }) {
  return (
    <div className="h-[7px] overflow-hidden rounded-full bg-[#ebe7f8] dark:bg-white/10" aria-hidden>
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
  const date = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: IST }).format(now);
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

  const stats: { label: string; value: string | number; note: string; days: number[]; href: string; icon: LucideIcon; tone: Tone }[] = [
    {
      label: "Problems solved",
      value: dsa.solvedCount,
      note: recent(activity.solved, `of ${problems.length} on the sheet`),
      days: activity.solved,
      href: "/dashboard/dsa",
      icon: Code2,
      tone: "violet",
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
      icon: FileText,
      tone: "green",
    },
    {
      label: "Mock interviews",
      value: career.interviewCount,
      note: recent(activity.interviews, `None in last ${range} days`),
      days: activity.interviews,
      href: "/dashboard/interview",
      icon: Mic,
      tone: "orange",
    },
    {
      label: "Learning streak",
      value: `${dsa.currentStreak} day${dsa.currentStreak === 1 ? "" : "s"}`,
      note: `Longest: ${dsa.longestStreak}`,
      days: activity.solved.map((n) => Math.min(n, 1)),
      href: "/dashboard/dsa",
      icon: Flame,
      tone: "blue",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">Your learning workspace</p>
          <h1 className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold tracking-tight break-words">
            {greeting}
            {firstName ? `, ${firstName}` : ""}. <span aria-hidden>👋</span>
          </h1>
          <p className="mt-1 hidden text-sm text-muted-foreground sm:block">Stay consistent. Build your expertise. Move closer to your career goals.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <p className="flex items-center gap-2 text-sm font-medium">
            <Calendar className="size-4.5" aria-hidden /> {date}
          </p>
          <a href="#today" className={`hidden h-10 items-center rounded-xl border bg-card px-4 sm:inline-flex text-sm font-bold hover:bg-muted ${FOCUS}`}>
            My learning plan ↗
          </a>
        </div>
      </div>

      <div className="flex flex-col gap-5 xl:grid xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:items-start">
        <div className="contents min-w-0 xl:block xl:space-y-5">
          <section className="order-1 flex flex-wrap items-center gap-6 rounded-2xl bg-linear-to-br from-[#2b1d72] via-[#4a2fb8] to-[#3b2699] p-5 text-white sm:p-7">
            <div className="min-w-0 flex-1 basis-72">
              <p className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-wide uppercase">Continue learning</p>
              <h2 className="mt-3 font-heading text-2xl font-extrabold sm:text-3xl">{next?.title ?? "DSA practice"}</h2>
              <p className="mt-1 text-sm text-violet-200">
                {next ? `${next.pattern} · ${nextTopicSolved} of ${nextTopicTotal} solved` : "Open the sheet to choose your next problem."}
              </p>
              {next && (
                <div className="mt-4 flex max-w-md items-center gap-3">
                  <div className="h-[9px] flex-1 overflow-hidden rounded-full bg-white/20" aria-hidden>
                    <div className="h-full rounded-full bg-linear-to-r from-[#c5b3fd] to-[#e77af9]" style={{ width: `${percent(nextTopicSolved, nextTopicTotal)}%` }} />
                  </div>
                  <span className="shrink-0 text-xs font-semibold tabular-nums">{percent(nextTopicSolved, nextTopicTotal)}% complete</span>
                </div>
              )}
              <Link
                href={tasks[0].href}
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#261a72] outline-none hover:bg-violet-50 focus-visible:ring-3 focus-visible:ring-violet-300"
              >
                {dsa.solvedCount > 0 ? "Resume learning" : "Start learning"} <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <LaptopArt className="hidden w-44 shrink-0 2xl:block" />
            <p className="-mt-2 text-sm font-semibold text-violet-200 sm:hidden">{sheet}% of the DSA sheet solved</p>
            <div className="relative hidden size-40 shrink-0 place-items-center sm:grid">
              <svg viewBox="0 0 160 160" className="absolute inset-0 -rotate-90" aria-hidden>
                <circle cx="80" cy="80" r="72" fill="none" strokeWidth="11" className="fill-[#2a1c70] stroke-white/20" />
                <circle cx="80" cy="80" r="72" fill="none" strokeWidth="11" pathLength="100" strokeLinecap={sheet > 0 ? "round" : "butt"} strokeDasharray={`${sheet} 100`} className="stroke-[#d97df9]" />
              </svg>
              <p className="relative text-center">
                <span className="block text-3xl font-extrabold tabular-nums">{sheet}%</span>
                <span className="block text-sm text-violet-200">DSA sheet</span>
              </p>
            </div>
          </section>

          <section aria-labelledby="performance" className="order-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="performance" className="font-heading text-xl font-bold">
                Performance overview
              </h2>
              <RangeSelect days={range} />
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {stats.map((s) => (
                <Link key={s.label} href={s.href} className={`rounded-2xl border bg-card p-3.5 shadow-sm hover:border-primary/40 ${FOCUS}`}>
                  <span className="flex flex-col items-start gap-2 2xl:flex-row 2xl:gap-3">
                    <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${TONES[s.tone].tile}`}>
                      <s.icon className={`size-5 ${TONES[s.tone].icon}`} aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] text-muted-foreground">{s.label}</span>
                      <span className="block text-2xl font-extrabold tabular-nums">{s.value}</span>
                    </span>
                  </span>
                  <span className="mt-2 flex flex-wrap items-end justify-between gap-x-2 gap-y-1">
                    <span className={`text-xs font-semibold ${s.note.startsWith("↑") ? "text-emerald-700 dark:text-emerald-300" : "text-muted-foreground"}`}>{s.note}</span>
                    <Sparkline days={s.days} className={`h-8 w-16 shrink-0 ${TONES[s.tone].icon}`} />
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <div className="order-4 grid gap-5 lg:grid-cols-2">
            <section className={CARD} aria-labelledby="paths">
              <CardTitle
                id="paths"
                icon={Code2}
                aside={
                  <Link href="/dashboard/dsa" className="font-bold text-primary hover:underline">
                    View all →
                  </Link>
                }
              >
                My learning paths
              </CardTitle>
              <ul className="mt-3 divide-y border-t">
                {topics.map((t, i) => {
                  const style = PATHS[i % PATHS.length];
                  return (
                    <li key={t.name}>
                      <Link href="/dashboard/dsa" className={`flex items-center gap-3 rounded-lg py-3 hover:bg-muted ${FOCUS}`}>
                        <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${TONES[style.tone].tile}`}>
                          <style.icon className={`size-6 ${TONES[style.tone].icon}`} aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold">{t.name}</span>
                          <span className="mb-1.5 block text-xs text-muted-foreground">
                            {t.solved} of {t.total} problems
                          </span>
                          <span className="flex items-center gap-3">
                            <span className="flex-1">
                              <Bar value={t.value} className={style.bar} />
                            </span>
                            <span className="text-xs font-semibold tabular-nums">{t.value}%</span>
                          </span>
                        </span>
                        <span className="grid size-8 shrink-0 place-items-center rounded-full border">
                          <ChevronRight className="size-4" aria-hidden />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className={CARD} aria-labelledby="toolkit">
              <CardTitle id="toolkit" icon={Building2}>
                Career toolkit
              </CardTitle>
              <ul className="mt-3 grid grid-cols-2 gap-2 sm:block sm:divide-y sm:border-t">
                {TOOLKIT.map((tool) => (
                  <li key={tool.href}>
                    <Link href={tool.href} className={`flex h-full flex-col items-start gap-2 rounded-xl border p-3 hover:bg-muted sm:flex-row sm:items-center sm:gap-3 sm:rounded-lg sm:border-0 sm:px-0 sm:py-2.5 ${FOCUS}`}>
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                        <tool.icon className="size-5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold">{tool.title}</span>
                        <span className="block text-xs text-muted-foreground">{tool.detail}</span>
                      </span>
                      <ChevronRight className="hidden size-5 shrink-0 text-primary sm:block" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <div className="contents min-w-0 xl:block xl:space-y-5">
          <section className={`${CARD} order-2 scroll-mt-24`} aria-labelledby="today">
            <CardTitle id="today" icon={Target} aside={`${done} of ${tasks.length} done`}>
              Today&apos;s plan
            </CardTitle>
            <div className="mt-3">
              <Bar value={percent(done, tasks.length)} />
            </div>
            <ul className="mt-2">
              {tasks.map((task) => (
                <li key={task.label}>
                  <Link href={task.href} className={`flex items-center gap-3 rounded-lg py-2 text-sm font-medium hover:bg-muted ${FOCUS}`}>
                    <span
                      className={`grid size-5.5 shrink-0 place-items-center rounded-[4px] border ${
                        task.done ? "border-[#22c55e] bg-[#22c55e] text-[#1c1541]" : "border-muted-foreground/40"
                      }`}
                    >
                      {task.done && <Check className="size-3.5" aria-hidden />}
                    </span>
                    <span className={task.done ? "text-muted-foreground line-through" : undefined}>
                      {task.label}
                      {task.done && <span className="sr-only"> (done)</span>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className={`${CARD} order-5`} aria-labelledby="revision">
            <CardTitle id="revision" icon={RotateCcw} aside={due.length > 0 ? `${due.length} due` : undefined}>
              Due for revision
            </CardTitle>
            {due.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">Nothing due. Solved problems return here on a schedule.</p>
            ) : (
              <ul className="mt-2 divide-y">
                {due.slice(0, 3).map((p) => (
                  <li key={p.id}>
                    <Link href={`/dashboard/dsa/${p.slug}`} className={`block rounded-lg py-2.5 hover:bg-muted ${FOCUS}`}>
                      <span className="block text-sm font-bold">{p.title}</span>
                      <span className="block text-xs text-muted-foreground">{p.pattern}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="relative order-6 overflow-hidden rounded-2xl bg-linear-to-br from-[#23175f] to-[#593dcc] p-6 text-white">
            <RobotArt className="pointer-events-none absolute right-2 bottom-2 w-24" />
            <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-violet-300 uppercase">
              <Sparkles className="size-4" aria-hidden /> AI mock interview
            </p>
            <h2 className="mt-3 font-heading text-xl font-extrabold">Your next career milestone.</h2>
            <p className="mt-2 pr-24 text-sm leading-relaxed text-violet-100">Answer questions about your projects and get feedback on each one.</p>
            <Link
              href="/dashboard/interview"
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#261a72] outline-none hover:bg-violet-50 focus-visible:ring-3 focus-visible:ring-violet-300"
            >
              Start an interview <ArrowRight className="size-4" aria-hidden />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
