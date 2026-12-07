"use client";

import { useDeferredValue, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { runPrecheck } from "@/lib/ats/precheck";
import { cn } from "@/lib/utils";
import { CreditsPill } from "@/components/ats/credits-pill";
import { JdPanel, MIN_CHARS } from "@/components/ats/jd-panel";
import { ReportView } from "@/components/ats/report-view";
import { ResumePanel } from "@/components/ats/resume-panel";
import { ScanBar } from "@/components/ats/scan-bar";
import { ScanHistory } from "@/components/ats/scan-history";
import {
  scanAccess,
  type AtsAiReport,
  type AtsPrecheck,
  type Entitlements,
  type HistoryItem,
} from "@/components/ats/types";

type Props = {
  entitlements: Entitlements;
  initialHistory: HistoryItem[];
  initialJd: string;
  initialJdLabel: string | null;
};

type Step = "resume" | "job" | "report";
type SavedReport = { scanId: string; aiReport: AtsAiReport; precheck: AtsPrecheck; cached: boolean };

// Same normalisation the server uses for its cache key, so a whitespace-only edit
// never marks a report as out of date.
const keyOf = (resume: string, jd: string) => `${resume.toLowerCase().replace(/\s+/g, " ").trim()}\u0000${jd.toLowerCase().replace(/\s+/g, " ").trim()}`;

export function AtsWorkspace({ entitlements, initialHistory, initialJd, initialJdLabel }: Props) {
  const [resumeText, setResumeText] = useState("");
  const [jdText, setJdText] = useState(initialJd);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [saved, setSaved] = useState<SavedReport | null>(null);
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [outOfCredits, setOutOfCredits] = useState(false);
  const [creditsLeft, setCreditsLeft] = useState(entitlements.scanCreditsRemaining);
  const [welcomeLeft, setWelcomeLeft] = useState(entitlements.welcomeScanAvailable);
  const [history, setHistory] = useState(initialHistory);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("resume");
  const [view, setView] = useState<"report" | "history">("report");
  const resumeRef = useRef<HTMLTextAreaElement>(null);
  const jdRef = useRef<HTMLTextAreaElement>(null);

  const access = scanAccess(creditsLeft, welcomeLeft, entitlements.isPro);
  const resumeOk = resumeText.trim().length >= MIN_CHARS;
  const jdOk = jdText.trim().length >= MIN_CHARS;

  // The free check runs live in the browser — no request, no credit.
  const deferredResume = useDeferredValue(resumeText);
  const deferredJd = useDeferredValue(jdText);
  const local = useMemo(
    () => (deferredResume.trim().length >= MIN_CHARS ? runPrecheck(deferredResume, deferredJd) : null),
    [deferredResume, deferredJd],
  );
  const precheck = local ?? saved?.precheck ?? null;
  const stale = saved !== null && savedKey !== keyOf(resumeText, jdText);

  async function handleFile(file: File) {
    setParsing(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/v1/ats/parse-pdf", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? "Could not read this PDF");
        return;
      }
      setResumeText(data.rawText);
      setFileName(file.name);
      toast.success("Resume text extracted");
    } catch {
      toast.error("Network problem while reading the PDF — please try again");
    } finally {
      setParsing(false);
    }
  }

  async function runScan() {
    setScanning(true);
    setScanError(null);
    setOutOfCredits(false);
    setView("report");
    setStep("report");
    try {
      const res = await fetch("/api/v1/ats/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, jdText }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 402) {
        setOutOfCredits(true);
        setCreditsLeft(0);
        setWelcomeLeft(false);
        return;
      }
      if (!res.ok) {
        setScanError(data.error ?? "The scan failed. Please try again.");
        return;
      }

      const wasCached = Boolean(data.cached);
      setSaved({ scanId: data.scanId, aiReport: data.aiReport, precheck: data.precheck, cached: wasCached });
      setSavedKey(keyOf(resumeText, jdText));
      if (wasCached) {
        toast.success("Loaded from cache — no credit used");
      } else {
        if (access.kind === "pro") setCreditsLeft((c) => Math.max(0, c - 1));
        else setWelcomeLeft(false);
        toast.success("Deep report ready");
      }
      setHistory((h) => [
        {
          id: data.scanId,
          createdAt: new Date().toISOString(),
          creditSource: access.kind === "welcome" ? "WELCOME" : "PASS",
          atsScore: data.aiReport.atsScore,
          keywordOverlapPercent: data.precheck.keywordOverlapPercent,
          jdTitle: jdText.split("\n").map((l) => l.trim()).find((l) => l.length >= 3)?.slice(0, 80) ?? "Job description",
          jdPreview: jdText.slice(0, 140),
        },
        ...h.filter((x) => x.id !== data.scanId),
      ].slice(0, 20));
    } catch {
      setScanError("Network problem — check your connection and try again. No credit was used.");
    } finally {
      setScanning(false);
    }
  }

  async function openScan(id: string) {
    setLoadingId(id);
    try {
      const res = await fetch(`/api/v1/ats/scans/${id}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? "Could not open this scan");
        return;
      }
      setResumeText(data.resumeText);
      setJdText(data.jdText);
      setFileName(null);
      setSaved({ scanId: data.id, aiReport: data.aiReport, precheck: data.precheck, cached: false });
      setSavedKey(keyOf(data.resumeText, data.jdText));
      setScanError(null);
      setOutOfCredits(false);
      setView("report");
      setStep("report");
    } catch {
      toast.error("Network problem — please try again");
    } finally {
      setLoadingId(null);
    }
  }

  async function copy(text: string, what = "Copied") {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(what);
    } catch {
      toast.error("Couldn't copy — select the text and copy it manually");
    }
  }

  // One primary action that always tells the student what to do next.
  function primary() {
    if (!resumeOk) {
      setStep("resume");
      resumeRef.current?.focus({ preventScroll: false });
      return;
    }
    if (!jdOk) {
      setStep("job");
      jdRef.current?.focus({ preventScroll: false });
      return;
    }
    if (access.kind === "none") return;
    void runScan();
  }

  const activeReport = saved && !stale ? saved : null;
  const aiReport = saved?.aiReport ?? null;

  const barLabel = scanning
    ? "Analyzing…"
    : !resumeOk
      ? "Add your resume to start"
      : !jdOk
        ? "Add the job description"
        : access.kind === "none"
          ? "No deep scans left"
          : aiReport && !stale
            ? "Re-run deep scan"
            : "Run AI deep scan";
  const barHint = scanning
    ? "Please keep this page open"
    : !resumeOk || !jdOk
      ? "Your free quick check updates as you type"
      : access.kind === "welcome"
        ? "Uses your 1 free deep scan"
        : access.kind === "pro"
          ? `Uses 1 of ${access.left} scans · same resume + JD is free`
          : "Free quick check is still available";

  const bar = {
    label: barLabel,
    hint: barHint,
    scanning,
    ready: resumeOk && jdOk,
    needsPro: access.kind === "none",
    onPress: primary,
  };

  const steps: { id: Step; label: string; done: boolean }[] = [
    { id: "resume", label: "Resume", done: resumeOk },
    { id: "job", label: "Job", done: jdOk },
    { id: "report", label: "Report", done: Boolean(precheck) },
  ];

  return (
    <div className="space-y-4 pb-28 lg:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CreditsPill access={access} proDaysLeft={entitlements.proDaysLeft} />
        <p className="text-xs text-muted-foreground">Same resume + JD again = free, served from cache.</p>
      </div>

      {/* Phone: three steps. Desktop shows everything side by side. */}
      <nav aria-label="Steps" className="grid grid-cols-3 gap-1.5 rounded-xl bg-muted p-1 lg:hidden">
        {steps.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-current={step === s.id ? "step" : undefined}
            onClick={() => setStep(s.id)}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-colors",
              step === s.id ? "bg-background shadow-sm" : "text-muted-foreground",
            )}
          >
            <span
              className={cn(
                "grid size-5 place-items-center rounded-full text-[11px]",
                s.done ? "bg-success text-background" : step === s.id ? "bg-primary text-primary-foreground" : "bg-muted-foreground/20",
              )}
            >
              {s.done ? <Check className="size-3" /> : i + 1}
            </span>
            {s.label}
          </button>
        ))}
      </nav>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="space-y-4">
          <ResumePanel
            className={step === "resume" ? "" : "hidden lg:flex"}
            value={resumeText}
            onChange={(v) => {
              setResumeText(v);
              setFileName(null);
            }}
            onFile={handleFile}
            parsing={parsing}
            fileName={fileName}
            onClear={() => {
              setResumeText("");
              setFileName(null);
            }}
            textareaRef={resumeRef}
          />
          <JdPanel
            className={step === "job" ? "" : "hidden lg:flex"}
            value={jdText}
            onChange={setJdText}
            prefilledFrom={initialJdLabel && jdText === initialJd ? initialJdLabel : null}
            textareaRef={jdRef}
          />
          <ScanBar {...bar} className="hidden lg:flex" />
        </div>

        <div className={cn("space-y-4 lg:sticky lg:top-20", step === "report" ? "" : "hidden lg:block")}>
          <div role="tablist" aria-label="Report or history" className="inline-flex rounded-lg bg-muted p-[3px] text-sm">
            {(["report", "history"] as const).map((v) => (
              <button
                key={v}
                role="tab"
                type="button"
                aria-selected={view === v}
                onClick={() => setView(v)}
                className={cn("rounded-md px-3 py-1 font-medium", view === v ? "bg-background shadow-sm" : "text-muted-foreground")}
              >
                {v === "report" ? "Report" : `History${history.length ? ` (${history.length})` : ""}`}
              </button>
            ))}
          </div>

          {view === "report" ? (
            <ReportView
              precheck={precheck}
              aiReport={aiReport}
              hasJd={jdOk}
              cached={Boolean(activeReport?.cached ?? saved?.cached)}
              stale={stale}
              scanning={scanning}
              scanError={scanError}
              outOfCredits={outOfCredits}
              access={access}
              onRunDeep={primary}
              onCopy={copy}
            />
          ) : (
            <ScanHistory items={history} activeId={saved?.scanId ?? null} loadingId={loadingId} onOpen={openScan} />
          )}
        </div>
      </div>

      {/* Phone: the next action is always one thumb-tap away. */}
      <div className="fixed inset-x-0 bottom-0 z-30 px-3 pb-3 lg:hidden">
        <ScanBar {...bar} className="mx-auto max-w-xl" />
      </div>
    </div>
  );
}
