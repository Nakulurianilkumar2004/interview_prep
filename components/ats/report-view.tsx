"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { PRO_PRICE } from "@/lib/billing/limits";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Loader2,
  MinusCircle,
  Sparkles,
  XCircle,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { scoreBand } from "@/lib/ats/score";
import { cn } from "@/lib/utils";
import { ScoreRing, TONE_SOFT_BG, TONE_TEXT } from "@/components/ats/score-ring";
import type { AtsAiReport, AtsPrecheck, ScanAccess } from "@/components/ats/types";

type PrecheckItem = AtsPrecheck["checks"][number];

const IMPACT_ORDER = { high: 0, medium: 1, low: 2 } as const;
const IMPACT_LABEL = { high: "High impact", medium: "Medium impact", low: "Quick win" } as const;

export type ReportViewProps = {
  precheck: AtsPrecheck | null;
  aiReport: AtsAiReport | null;
  hasJd: boolean;
  cached: boolean;
  /** The resume or JD was edited after the AI report was generated. */
  stale: boolean;
  scanning: boolean;
  scanError: string | null;
  outOfCredits: boolean;
  access: ScanAccess;
  onRunDeep: () => void;
  onCopy: (text: string, what?: string) => void;
};

export function ReportView(p: ReportViewProps) {
  if (!p.precheck) return <EmptyReport />;

  const { precheck, aiReport } = p;
  const score = aiReport ? aiReport.atsScore : precheck.localScore;
  const band = scoreBand(score);
  const formatChecks = precheck.checks.filter((c) => c.id !== "keyword_overlap");
  const formatPassed = formatChecks.filter((c) => c.passed).length;
  const keywordCheck = precheck.checks.find((c) => c.id === "keyword_overlap");
  const keywordScored = keywordCheck ? !keywordCheck.skipped : precheck.matchedKeywords.length + precheck.missingKeywords.length > 0;
  const totalSkills = precheck.matchedKeywords.length + precheck.missingKeywords.length;

  const missing = aiReport?.missingKeywords.length ? aiReport.missingKeywords : precheck.missingKeywords;

  return (
    <div className="space-y-4">
      {p.stale && aiReport && (
        <div role="status" className="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 px-3 py-2.5 text-xs">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
          <p>
            You changed your resume or the job description after this AI report was made. The checks below are
            live; run the deep scan again to refresh the score and bullets.
          </p>
        </div>
      )}

      {/* ── Score hero ───────────────────────────────────────────── */}
      <Card>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4 sm:gap-5">
            <ScoreRing value={score} size={120} />
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant={aiReport ? "default" : "outline"} className="text-[11px]">
                  {aiReport ? "AI ATS score" : "Quick score · free"}
                </Badge>
                {p.cached && aiReport && <Badge variant="secondary">cached · no credit used</Badge>}
              </div>
              <p className={cn("text-xl font-semibold leading-tight", TONE_TEXT[band.tone])}>{band.label}</p>
              <p className="text-xs leading-relaxed text-muted-foreground">{band.summary}</p>
              {aiReport && (
                <p className="text-xs text-muted-foreground">
                  Quick check: <span className="font-medium text-foreground tabular-nums">{precheck.localScore}</span>/100
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Metric
              label="Format checks"
              value={`${formatPassed}/${formatChecks.length}`}
              hint="passed"
              tone={formatPassed === formatChecks.length ? "success" : formatPassed >= formatChecks.length - 2 ? "warning" : "destructive"}
            />
            <Metric
              label="Keyword match"
              value={keywordScored ? `${precheck.keywordOverlapPercent}%` : "—"}
              hint={keywordScored ? `${precheck.matchedKeywords.length}/${totalSkills} skills` : p.hasJd ? "no skills found" : "add a JD"}
              tone={!keywordScored ? undefined : precheck.keywordOverlapPercent >= 70 ? "success" : precheck.keywordOverlapPercent >= 40 ? "warning" : "destructive"}
            />
            <Metric
              label="Words"
              value={String(precheck.wordCount)}
              hint="ideal 350–650"
              tone={precheck.wordCount >= 350 && precheck.wordCount <= 650 ? "success" : "warning"}
            />
          </div>
        </CardContent>
      </Card>

      {/* ── Deep-report call to action / progress / error ────────── */}
      {p.scanning ? (
        <ScanProgress />
      ) : !aiReport ? (
        <DeepCta {...p} />
      ) : null}

      {p.scanError && !p.scanning && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-xs">
          <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
          <p>{p.scanError}</p>
        </div>
      )}

      {/* ── Keywords ─────────────────────────────────────────────── */}
      {(precheck.matchedKeywords.length > 0 || missing.length > 0) && (
        <Section
          title="Keywords"
          action={
            missing.length > 0 && (
              <Button size="xs" variant="ghost" onClick={() => p.onCopy(missing.join(", "), "Missing keywords copied")}>
                <Copy /> Copy missing
              </Button>
            )
          }
        >
          {missing.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-medium text-destructive">
                Missing from your resume ({missing.length}){aiReport && " · most important first"}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {missing.map((k) => (
                  <Badge key={k} variant="destructive" className="text-xs">
                    {k}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          {precheck.matchedKeywords.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-medium text-success">Already matched ({precheck.matchedKeywords.length})</p>
              <div className="flex flex-wrap gap-1.5">
                {precheck.matchedKeywords.map((k) => (
                  <Badge key={k} variant="success" className="text-xs">
                    <Check className="size-3" /> {k}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </Section>
      )}

      {/* ── AI report ────────────────────────────────────────────── */}
      {aiReport && aiReport.formattingRedFlags.length > 0 && (
        <Section title="Formatting red flags" count={aiReport.formattingRedFlags.length}>
          <ul className="space-y-2">
            {aiReport.formattingRedFlags.map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {aiReport && (
        <Section
          title="Tailored bullets"
          action={
            <Button
              size="xs"
              variant="ghost"
              onClick={() => p.onCopy(aiReport.tailoredBullets.map((b) => `• ${b.rewritten}`).join("\n"), "All bullets copied")}
            >
              <Copy /> Copy all
            </Button>
          }
        >
          <div className="space-y-3">
            {aiReport.tailoredBullets.map((b, i) => (
              <div key={i} className="overflow-hidden rounded-xl border">
                {b.original && (
                  <div className="border-b bg-muted/50 px-3 py-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Before</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{b.original}</p>
                  </div>
                )}
                <div className="px-3 py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-success">
                    {b.original ? "After" : "Suggested"}
                  </p>
                  <div className="mt-0.5 flex items-start justify-between gap-2">
                    <p className="text-sm leading-relaxed">{b.rewritten}</p>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      className="shrink-0"
                      aria-label="Copy this bullet"
                      onClick={() => p.onCopy(b.rewritten, "Bullet copied")}
                    >
                      <Copy />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Guardrail: a bullet that adds a number, date or employer not already in your resume is thrown away.
          </p>
        </Section>
      )}

      {/* ── Checklist ────────────────────────────────────────────── */}
      <Checklist checks={precheck.checks} />
    </div>
  );
}

function Metric({ label, value, hint, tone }: { label: string; value: string; hint: string; tone?: "success" | "warning" | "destructive" }) {
  return (
    <div className={cn("rounded-xl px-2.5 py-2.5 text-center", tone ? TONE_SOFT_BG[tone] : "bg-muted")}>
      <p className={cn("text-lg font-semibold leading-none tabular-nums", tone && TONE_TEXT[tone])}>{value}</p>
      <p className="mt-1.5 text-[11px] font-medium leading-tight">{label}</p>
      <p className="text-[10px] leading-tight text-muted-foreground">{hint}</p>
    </div>
  );
}

function Section({ title, count, action, children }: { title: string; count?: number; action?: ReactNode; children: ReactNode }) {
  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">
            {title}
            {count !== undefined && <span className="ml-1.5 font-normal text-muted-foreground">({count})</span>}
          </h3>
          {action}
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

function Checklist({ checks }: { checks: PrecheckItem[] }) {
  const [showPassed, setShowPassed] = useState(false);
  const failed = checks
    .filter((c) => !c.passed && !c.skipped)
    .sort((a, b) => IMPACT_ORDER[a.impact ?? "low"] - IMPACT_ORDER[b.impact ?? "low"]);
  const skipped = checks.filter((c) => c.skipped);
  const passed = checks.filter((c) => c.passed);

  return (
    <Section title="Resume health checks" count={failed.length === 0 ? undefined : failed.length}>
      {failed.length === 0 && (
        <p className="flex items-center gap-2 rounded-lg bg-success/10 px-3 py-2 text-sm text-success">
          <CheckCircle2 className="size-4" /> Every format check passed.
        </p>
      )}
      <ul className="space-y-2.5">
        {failed.map((c) => (
          <CheckRow key={c.id} item={c} />
        ))}
        {skipped.map((c) => (
          <CheckRow key={c.id} item={c} />
        ))}
      </ul>
      {passed.length > 0 && (
        <>
          <button
            type="button"
            aria-expanded={showPassed}
            onClick={() => setShowPassed((v) => !v)}
            className="flex w-full items-center justify-between rounded-lg bg-muted/60 px-3 py-2 text-xs font-medium hover:bg-muted"
          >
            {passed.length} passed check{passed.length === 1 ? "" : "s"}
            <ChevronDown className={cn("size-4 transition-transform", showPassed && "rotate-180")} />
          </button>
          {showPassed && (
            <ul className="space-y-2.5">
              {passed.map((c) => (
                <CheckRow key={c.id} item={c} />
              ))}
            </ul>
          )}
        </>
      )}
    </Section>
  );
}

function CheckRow({ item }: { item: PrecheckItem }) {
  return (
    <li className="flex items-start gap-2.5">
      {item.skipped ? (
        <MinusCircle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      ) : item.passed ? (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
      ) : (
        <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
      )}
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 text-sm font-medium">
          {item.label}
          {!item.passed && !item.skipped && item.impact && (
            <span
              className={cn(
                "rounded-full px-1.5 py-px text-[10px] font-medium",
                item.impact === "high" ? "bg-destructive/10 text-destructive" : item.impact === "medium" ? "bg-warning/10 text-warning" : "bg-muted text-muted-foreground",
              )}
            >
              {IMPACT_LABEL[item.impact]}
            </span>
          )}
        </p>
        <p className="text-xs leading-relaxed text-muted-foreground">{item.detail}</p>
      </div>
    </li>
  );
}

function DeepCta({ access, hasJd, outOfCredits, onRunDeep }: ReportViewProps) {
  if (!hasJd) {
    return (
      <div className="rounded-xl border border-dashed px-4 py-3 text-xs text-muted-foreground">
        <p className="font-medium text-foreground">Add a job description to go further</p>
        <p className="mt-0.5">You&apos;ll get a keyword match, an AI score for that role and three rewritten bullets.</p>
      </div>
    );
  }
  const none = access.kind === "none";
  return (
    <Card className={cn(outOfCredits || none ? "border-warning/40" : "border-primary/30 bg-primary/5")}>
      <CardContent className="space-y-3">
        <div className="flex items-start gap-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            {none ? <Zap className="size-4" /> : <Sparkles className="size-4" />}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold">{none ? "Unlock the AI deep report" : "Get the AI deep report"}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              A score for this exact role, the most important missing keywords, formatting red flags and three
              rewritten bullets — without ever inventing numbers.
            </p>
          </div>
        </div>
        {none ? (
          <Button className="w-full" render={<Link href="/dashboard/billing" />}>
            <Zap /> Get Pro for {PRO_PRICE}
          </Button>
        ) : (
          <Button className="w-full" onClick={onRunDeep}>
            <Sparkles /> Run deep scan · {access.kind === "welcome" ? "free" : "1 credit"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

const STEPS = ["Reading your resume", "Matching it against the job description", "Writing tailored bullets", "Checking every number against your resume"];

function ScanProgress() {
  // Purely cosmetic: the request is a single call, so the steps advance on a timer.
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => Math.min(n + 1, STEPS.length - 1)), 4500);
    return () => clearInterval(t);
  }, []);
  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardContent className="space-y-3" role="status" aria-live="polite">
        <div className="flex items-center gap-2.5">
          <Loader2 className="size-4 animate-spin text-primary" />
          <p className="text-sm font-semibold">Analyzing — usually 10–20 seconds</p>
        </div>
        <ol className="space-y-1.5">
          {STEPS.map((s, idx) => (
            <li key={s} className={cn("flex items-center gap-2 text-xs", idx > i && "text-muted-foreground/60", idx === i && "font-medium")}>
              {idx < i ? <CheckCircle2 className="size-3.5 text-success" /> : idx === i ? <Loader2 className="size-3.5 animate-spin text-primary" /> : <span className="size-3.5 rounded-full border" />}
              {s}
            </li>
          ))}
        </ol>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-1/3 animate-pulse rounded-full bg-primary" />
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyReport() {
  return (
    <Card className="border-dashed bg-transparent shadow-none ring-0 border">
      <CardContent className="space-y-4 py-2">
        <div>
          <h3 className="text-sm font-semibold">Your report appears here</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">It updates live as you type — the quick check is free and instant.</p>
        </div>
        <ol className="space-y-3">
          {[
            ["Add your resume", "Upload a text-based PDF or paste the text."],
            ["Paste the job description", "So we can match keywords for that exact role."],
            ["Run the AI deep scan", "A role-specific score and three rewritten bullets."],
          ].map(([t, d], idx) => (
            <li key={t} className="flex items-start gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{idx + 1}</span>
              <div>
                <p className="text-sm font-medium">{t}</p>
                <p className="text-xs text-muted-foreground">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
