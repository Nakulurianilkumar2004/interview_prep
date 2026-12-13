"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Circle,
  Code2,
  Flame,
  Lock,
  NotebookPen,
  Play,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatBadgeLabel, DSA_BADGE_INFO, type DsaBadgeType } from "@/components/dsa/badge-info";
import { getTopicIcon } from "@/components/dsa/topic-icons";

type Difficulty = "EASY" | "MEDIUM" | "HARD";
type Status = "NOT_STARTED" | "SOLVED" | "REVISION";
type Interval = "D3" | "D7" | "D15";

type Problem = {
  id: string;
  slug: string;
  solvable: boolean;
  /** Needs Pro. */
  locked: boolean;
  hasAccepted: boolean;
  title: string;
  pattern: string;
  difficulty: Difficulty;
  companies: string[];
  status: Status;
  notes: string;
  revisionInterval: Interval | null;
  revisitAt: string | null;
};

type Due = { id: string; slug: string; title: string; pattern: string };

type Props = {
  problems: Problem[];
  stats: { solvedCount: number; currentStreak: number; longestStreak: number };
  dueRevisions: Due[];
  badges: { badgeType: string; topic: string }[];
};

const DIFFICULTY_META: Record<Difficulty, { label: string; variant: "success" | "warning" | "destructive"; bar: string }> = {
  EASY: { label: "Easy", variant: "success", bar: "bg-emerald-500" },
  MEDIUM: { label: "Medium", variant: "warning", bar: "bg-amber-500" },
  HARD: { label: "Hard", variant: "destructive", bar: "bg-rose-500" },
};

const STATUS_OPTIONS = [
  { value: "NOT_STARTED", label: "Not started" },
  { value: "SOLVED", label: "Solved" },
  { value: "REVISION:D3", label: "Revise in 3 days" },
  { value: "REVISION:D7", label: "Revise in 7 days" },
  { value: "REVISION:D15", label: "Revise in 15 days" },
] as const;

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "NOT_STARTED", label: "To do" },
  { value: "SOLVED", label: "Solved" },
  { value: "REVISION", label: "Revision" },
] as const;

const DIFFICULTY_FILTERS = [
  { value: "all", label: "All levels" },
  { value: "EASY", label: "Easy" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HARD", label: "Hard" },
] as const;

function statusValue(p: Pick<Problem, "status" | "revisionInterval">): string {
  return p.status === "REVISION" ? `REVISION:${p.revisionInterval ?? "D3"}` : p.status;
}

// The browser clock, read once per page load. The server snapshot is null so the
// server HTML and the first client render agree; the label appears right after.
const subscribeNever = () => () => {};
const clientNow = (() => {
  let value: number | null = null;
  return () => (value ??= Date.now());
})();
const serverNow = () => null;

// `now` is only known after mount: reading the clock during render would make
// the server HTML and the first browser render disagree (a hydration mismatch).
function revisionLabel(revisitAt: string | null, now: number | null): string | null {
  if (!revisitAt || now === null) return null;
  const days = Math.ceil((new Date(revisitAt).getTime() - now) / 86_400_000);
  if (days <= 0) return "Due now";
  return `Due in ${days}d`;
}

function Pills<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
            value === o.value
              ? "border-primary bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function StatusIcon({ status }: { status: Status }) {
  if (status === "SOLVED") return <CheckCircle2 className="size-5 text-emerald-500" aria-label="Solved" />;
  if (status === "REVISION") return <RefreshCw className="size-5 text-amber-500" aria-label="In revision" />;
  return <Circle className="size-5 text-muted-foreground/40" aria-label="Not started" />;
}

export function DsaSheet({ problems: initial, stats, dueRevisions, badges }: Props) {
  const [problems, setProblems] = useState(initial);
  const [due, setDue] = useState(dueRevisions);
  const [pattern, setPattern] = useState("all");
  const [difficulty, setDifficulty] = useState<(typeof DIFFICULTY_FILTERS)[number]["value"]>("all");
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]["value"]>("all");
  const [company, setCompany] = useState("all");
  const [query, setQuery] = useState("");
  const [notesFor, setNotesFor] = useState<Problem | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const now = useSyncExternalStore(subscribeNever, clientNow, serverNow);

  const done = (p: Problem) => p.status !== "NOT_STARTED";
  const solvedCount = problems.filter(done).length;
  const ringPct = Math.round((solvedCount / Math.max(1, problems.length)) * 100);

  const patterns = useMemo(() => {
    const map = new Map<string, { total: number; done: number }>();
    for (const p of problems) {
      const entry = map.get(p.pattern) ?? { total: 0, done: 0 };
      entry.total += 1;
      if (p.status !== "NOT_STARTED") entry.done += 1;
      map.set(p.pattern, entry);
    }
    return [...map.entries()];
  }, [problems]);

  const byDifficulty = useMemo(
    () =>
      (Object.keys(DIFFICULTY_META) as Difficulty[]).map((d) => {
        const all = problems.filter((p) => p.difficulty === d);
        return { d, total: all.length, done: all.filter(done).length };
      }),
    [problems],
  );

  const companies = useMemo(
    () => [...new Set(problems.flatMap((p) => p.companies))].sort((a, b) => a.localeCompare(b)),
    [problems],
  );

  const nextUp = problems.find((p) => p.solvable && !p.locked && p.status === "NOT_STARTED");
  const lockedCount = problems.filter((p) => p.locked).length;

  const filtered = problems.filter((p) => {
    if (pattern !== "all" && p.pattern !== pattern) return false;
    if (difficulty !== "all" && p.difficulty !== difficulty) return false;
    if (statusFilter !== "all" && p.status !== statusFilter) return false;
    if (company !== "all" && !p.companies.includes(company)) return false;
    if (query) {
      const q = query.toLowerCase();
      if (!p.title.toLowerCase().includes(q) && !p.companies.some((c) => c.toLowerCase().includes(q))) {
        return false;
      }
    }
    return true;
  });

  // Group by pattern, keeping the sheet's own order.
  const groupMap = new Map<string, Problem[]>();
  for (const p of filtered) groupMap.set(p.pattern, [...(groupMap.get(p.pattern) ?? []), p]);
  const groups = [...groupMap.entries()];

  const filtersActive =
    pattern !== "all" || difficulty !== "all" || statusFilter !== "all" || company !== "all" || query !== "";

  function clearFilters() {
    setPattern("all");
    setDifficulty("all");
    setStatusFilter("all");
    setCompany("all");
    setQuery("");
  }

  async function patchProgress(
    problem: Problem,
    patch: { status?: Status; revisionInterval?: Interval; notes?: string },
  ) {
    const prev = problems;
    setProblems((ps) =>
      ps.map((p) => {
        if (p.id !== problem.id) return p;
        const next = { ...p };
        if (patch.status) next.status = patch.status;
        if (patch.status === "REVISION") {
          next.revisionInterval = patch.revisionInterval ?? "D3";
          const days = { D3: 3, D7: 7, D15: 15 }[next.revisionInterval];
          next.revisitAt = new Date(Date.now() + days * 86_400_000).toISOString();
        } else if (patch.status) {
          next.revisionInterval = null;
          next.revisitAt = null;
        }
        if (patch.notes !== undefined) next.notes = patch.notes;
        return next;
      }),
    );
    const res = await fetch("/api/v1/dsa/progress", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ problemId: problem.id, ...patch }),
    });
    if (!res.ok) {
      setProblems(prev);
      const data = await res.json().catch(() => null);
      toast.error(data?.error ?? "Could not save progress");
      return;
    }
    const data = await res.json();
    if (patch.status) setDue((d) => d.filter((x) => x.id !== problem.id));
    if (data.newBadges?.length) {
      toast.success(`New badge: ${DSA_BADGE_INFO[data.newBadges[0] as DsaBadgeType]?.label ?? "unlocked"}`);
    }
  }

  function onStatusChange(problem: Problem, value: string) {
    if (value.startsWith("REVISION:")) {
      patchProgress(problem, { status: "REVISION", revisionInterval: value.split(":")[1] as Interval });
    } else {
      patchProgress(problem, { status: value as Status });
    }
  }

  return (
    <div className="min-w-0 space-y-8">
      {/* ── Overview ─────────────────────────────────────────────── */}
      <section aria-label="Your progress" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card>
          <CardContent className="flex flex-col items-start gap-3 py-4 xl:flex-row xl:items-center xl:gap-4">
            <div
              className="grid size-16 shrink-0 place-items-center rounded-full"
              style={{ background: `conic-gradient(var(--primary) ${ringPct * 3.6}deg, var(--muted) 0)` }}
            >
              <span className="grid size-12 place-items-center rounded-full bg-card text-sm font-semibold tabular-nums">
                {ringPct}%
              </span>
            </div>
            <div>
              <p className="text-2xl font-semibold leading-none tabular-nums">
                {solvedCount}
                <span className="text-base font-normal text-muted-foreground">/{problems.length}</span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">problems done</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col items-start gap-3 py-4 xl:flex-row xl:items-center xl:gap-4">
            <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-orange-500/10">
              <Flame className="size-6 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-semibold leading-none tabular-nums">
                {stats.currentStreak}
                <span className="text-base font-normal text-muted-foreground"> day{stats.currentStreak === 1 ? "" : "s"}</span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">current streak · best {stats.longestStreak}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-2 md:col-span-1">
          <CardContent className="flex flex-col items-start gap-3 py-4 xl:flex-row xl:items-center xl:gap-4">
            <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-amber-500/10">
              <Award className="size-6 text-amber-500" />
            </div>
            <div className="min-w-0">
              <p className="text-2xl font-semibold leading-none tabular-nums">
                {badges.length}
                <span className="text-base font-normal text-muted-foreground"> badge{badges.length === 1 ? "" : "s"}</span>
              </p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {badges.length > 0
                  ? badges
                      .slice(0, 3)
                      .map((b) => DSA_BADGE_INFO[b.badgeType as DsaBadgeType]?.emoji ?? "🏅")
                      .join(" ") +
                    " " +
                    formatBadgeLabel(badges[0].badgeType as DsaBadgeType, badges[0].topic)
                  : "solve problems to earn badges"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-2 md:col-span-1">
          <CardContent className="space-y-2 py-4">
            {byDifficulty.map(({ d, total, done: n }) => (
              <div key={d} className="flex items-center gap-2 text-xs">
                <span className="w-14 text-muted-foreground">{DIFFICULTY_META[d].label}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full ${DIFFICULTY_META[d].bar}`}
                    style={{ width: `${(n / Math.max(1, total)) * 100}%` }}
                  />
                </div>
                <span className="w-12 text-right tabular-nums">
                  {n}/{total}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      {lockedCount > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-primary/30 bg-accent p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-sm text-accent-foreground">
            <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
            Free plan: {problems.length - lockedCount} problems are open. Pro unlocks the other {lockedCount}.
          </p>
          <Button size="sm" render={<Link href="/dashboard/billing" />}>
            Upgrade to Pro
          </Button>
        </div>
      )}

      {/* ── Up next + revision queue ─────────────────────────────── */}
      {(nextUp || due.length > 0) && (
        <section aria-label="What to do next" className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {nextUp && (
            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="flex items-center justify-between gap-3 py-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary">Up next</p>
                  <p className="mt-0.5 truncate text-sm font-medium">{nextUp.title}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {nextUp.pattern} · {DIFFICULTY_META[nextUp.difficulty].label}
                  </p>
                </div>
                <Button size="sm" render={<Link href={`/dashboard/dsa/${nextUp.slug}`} />}>
                  <Play className="size-3.5" /> Solve
                </Button>
              </CardContent>
            </Card>
          )}
          {due.length > 0 && (
            <Card className="border-amber-500/40 bg-amber-500/5">
              <CardContent className="space-y-2 py-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400">
                  Due for revision ({due.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {due.map((d) => (
                    <Link
                      key={d.id}
                      href={`/dashboard/dsa/${d.slug}`}
                      className="rounded-lg border bg-card px-2.5 py-1 text-xs hover:bg-muted"
                    >
                      {d.title} <span className="text-muted-foreground">· {d.pattern}</span>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </section>
      )}

      {/* ── Patterns ─────────────────────────────────────────────── */}
      <section aria-label="Patterns">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Patterns</h2>
          {pattern !== "all" && (
            <button
              type="button"
              onClick={() => setPattern("all")}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Show all patterns
            </button>
          )}
        </div>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 xl:grid-cols-5">
          {patterns.map(([name, { total, done: n }]) => {
            const Icon = getTopicIcon(name);
            const active = pattern === name;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={active}
                onClick={() => setPattern(active ? "all" : name)}
                className={`w-40 shrink-0 rounded-xl border p-3 text-left transition-colors sm:w-auto ${
                  active ? "border-primary bg-primary/5" : "bg-card hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`size-4 shrink-0 ${n === total ? "text-emerald-500" : "text-muted-foreground"}`} />
                  <span className="truncate text-xs font-medium">{name}</span>
                </div>
                <p className="mt-1 text-[11px] tabular-nums text-muted-foreground">
                  {n}/{total} done
                </p>
                <Progress value={(n / total) * 100} className="mt-1.5 h-1" />
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Filters ──────────────────────────────────────────────── */}
      <section aria-label="Filters" className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search problem or company"
              aria-label="Search problems"
              className="pl-8"
            />
          </div>
          <Select
            value={company}
            items={[{ value: "all", label: "All companies" }, ...companies.map((c) => ({ value: c, label: c }))]}
            onValueChange={(v) => setCompany(v ?? "all")}
          >
            <SelectTrigger className="w-full sm:w-48" aria-label="Company">
              <SelectValue placeholder="Company" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All companies</SelectItem>
              {companies.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-4">
            <Pills label="Difficulty" options={DIFFICULTY_FILTERS} value={difficulty} onChange={setDifficulty} />
            <Pills label="Status" options={STATUS_FILTERS} value={statusFilter} onChange={setStatusFilter} />
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="tabular-nums">
              {filtered.length} of {problems.length} problems
            </span>
            {filtersActive && (
              <button type="button" onClick={clearFilters} className="inline-flex items-center gap-1 hover:text-foreground">
                <X className="size-3" /> Clear
              </button>
            )}
          </div>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Code2 className="size-3.5 shrink-0" /> Solve in JavaScript or Python — your code runs in your browser and
          is graded on every hidden test case. A problem counts as solved once all tests pass.
        </p>
      </section>

      {/* ── Problem list ─────────────────────────────────────────── */}
      <section aria-label="Problems" className="space-y-6">
        {groups.length === 0 && (
          <div className="rounded-xl border border-dashed py-12 text-center">
            <p className="text-sm font-medium">No problems match these filters</p>
            <Button size="sm" variant="outline" className="mt-3" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        )}

        {groups.map(([groupName, items]) => {
          const total = problems.filter((p) => p.pattern === groupName);
          const groupDone = total.filter(done).length;
          return (
            <div key={groupName}>
              <div className="mb-2 flex items-center justify-between px-1">
                <h3 className="text-sm font-semibold">{groupName}</h3>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {groupDone}/{total.length} done
                </span>
              </div>
              <Card className="overflow-hidden py-0">
                <ul className="divide-y">
                  {items.map((p) => {
                    const rev = p.status === "REVISION" ? revisionLabel(p.revisitAt, now) : null;
                    return (
                      <li
                        key={p.id}
                        className={`flex flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center ${
                          p.status === "SOLVED" ? "bg-emerald-500/5" : ""
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          <div className="mt-0.5 shrink-0">
                            <StatusIcon status={p.status} />
                          </div>
                          <div className="min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              {p.solvable ? (
                                <Link
                                  href={`/dashboard/dsa/${p.slug}`}
                                  className="text-sm font-medium hover:text-primary hover:underline"
                                >
                                  {p.title}
                                </Link>
                              ) : (
                                <span className="text-sm font-medium">{p.title}</span>
                              )}
                              <Badge variant={DIFFICULTY_META[p.difficulty].variant} className="text-[10px]">
                                {DIFFICULTY_META[p.difficulty].label.toLowerCase()}
                              </Badge>
                              {rev && (
                                <Badge variant={rev === "Due now" ? "warning" : "outline"} className="text-[10px]">
                                  {rev}
                                </Badge>
                              )}
                              {!p.solvable && (
                                <Badge variant="outline" className="text-[10px] font-normal">
                                  tracker only
                                </Badge>
                              )}
                            </div>
                            {p.companies.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {p.companies.slice(0, 4).map((c) => (
                                  <Badge key={c} variant="outline" className="text-[10px] font-normal">
                                    {c}
                                  </Badge>
                                ))}
                                {p.companies.length > 4 && (
                                  <span className="text-[10px] text-muted-foreground">+{p.companies.length - 4}</span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2 pl-8 lg:pl-0">
                          <Select
                            value={statusValue(p)}
                            items={STATUS_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                            onValueChange={(v) => v && onStatusChange(p, v)}
                          >
                            <SelectTrigger className="h-8 w-40" aria-label={`Status for ${p.title}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {STATUS_OPTIONS.map((o) => (
                                <SelectItem
                                  key={o.value}
                                  value={o.value}
                                  disabled={o.value !== "NOT_STARTED" && p.status === "NOT_STARTED" && !p.hasAccepted}
                                >
                                  {o.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Button
                            size="icon"
                            variant={p.notes ? "secondary" : "ghost"}
                            aria-label={`Notes for ${p.title}`}
                            onClick={() => {
                              setNotesFor(p);
                              setNotesDraft(p.notes);
                            }}
                          >
                            <NotebookPen className="size-4" />
                          </Button>
                          {p.locked ? (
                            <Button size="sm" variant="outline" render={<Link href="/dashboard/billing" />}>
                              <Lock className="size-3.5" /> Pro
                            </Button>
                          ) : p.solvable ? (
                            <Button
                              size="sm"
                              variant={p.status === "SOLVED" ? "outline" : "default"}
                              render={<Link href={`/dashboard/dsa/${p.slug}`} />}
                            >
                              <Play className="size-3.5" /> {p.status === "SOLVED" ? "Redo" : "Solve"}
                            </Button>
                          ) : (
                            <span className="w-[72px]" aria-hidden />
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </div>
          );
        })}
      </section>

      <Dialog open={Boolean(notesFor)} onOpenChange={(open) => !open && setNotesFor(null)}>
        <DialogContent>
          {notesFor && (
            <>
              <DialogHeader>
                <DialogTitle>{notesFor.title}</DialogTitle>
                <DialogDescription>Your approach, edge cases, mistakes to avoid.</DialogDescription>
              </DialogHeader>
              <Textarea
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                className="min-h-32 text-sm"
                maxLength={4000}
                placeholder="e.g. Use a hashmap of value → index; watch for duplicates."
              />
              <Button
                onClick={() => {
                  patchProgress(notesFor, { notes: notesDraft });
                  setNotesFor(null);
                }}
              >
                Save notes
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
