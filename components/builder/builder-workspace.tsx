"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import { AlertTriangle, Eye, FileText, Info, Lock, Palette, RefreshCw, Target, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScoreRing } from "@/components/ats/score-ring";
import { ContentEditor } from "@/components/builder/content-editor";
import { DesignPanel } from "@/components/builder/design-panel";
import { ResumeHtml } from "@/components/builder/resume-html";
import { ScorePanel } from "@/components/builder/score-panel";
import { fixSymbols, unsupportedCharacters } from "@/lib/builder/charset";
import { scoreResume } from "@/lib/builder/score";
import { hasOwnContent, SAMPLE_RESUME } from "@/lib/builder/sample";
import { canDownloadTemplate, PRO_PRICE } from "@/lib/billing/limits";
import { defaultDesign, getTemplate } from "@/lib/builder/templates";
import type { ResumeData, ResumeDesign } from "@/lib/builder/types";
import { cn } from "@/lib/utils";

const PdfPreview = dynamic(() => import("@/components/builder/pdf-preview"), {
  ssr: false,
  loading: () => (
    <div className="grid h-[72vh] min-h-[480px] place-items-center rounded-lg border text-sm text-muted-foreground">Loading preview...</div>
  ),
});

type Props = {
  initialData: ResumeData;
  initialTemplateId: string;
  initialDesign: ResumeDesign;
  isPro: boolean;
  /** The one template a free student has already downloaded. */
  freeTemplateId: string | null;
  /** Nothing saved yet — contact and education came from the student's profile. */
  prefilled?: boolean;
};
type SaveState = "idle" | "saving" | "saved" | "error";
type Tab = "content" | "design" | "score";

const TABS: { id: Tab; label: string; icon: typeof FileText }[] = [
  { id: "content", label: "Content", icon: FileText },
  { id: "design", label: "Design", icon: Palette },
  { id: "score", label: "ATS score", icon: Target },
];

export function BuilderWorkspace({ initialData, initialTemplateId, initialDesign, isPro, freeTemplateId, prefilled = false }: Props) {
  const [freeTemplate, setFreeTemplate] = useState(freeTemplateId);
  const [data, setData] = useState(initialData);
  const [templateId, setTemplateId] = useState(initialTemplateId);
  const [design, setDesign] = useState(initialDesign);
  const [jd, setJd] = useState("");
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showPrefilled, setShowPrefilled] = useState(prefilled);
  const [tab, setTab] = useState<Tab>("content");
  // Phones show the preview as its own screen; desktop always shows it beside the editor.
  const [showPreview, setShowPreview] = useState(false);
  const [exact, setExact] = useState(false);
  const [pages, setPages] = useState(1);
  const firstRender = useRef(true);
  // Latest edits that have not reached the server yet (for flush-on-leave and the retry button).
  const pending = useRef<{ templateId: string; data: ResumeData; design: ResumeDesign } | null>(null);
  const seq = useRef(0);

  async function persist(payload: { templateId: string; data: ResumeData; design: ResumeDesign }, keepalive = false) {
    const mine = ++seq.current;
    try {
      const res = await fetch("/api/v1/builder/resume", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive,
      });
      // A newer save has started since; its result is the one that matters.
      if (mine !== seq.current) return;
      if (res.ok) {
        if (pending.current === payload) pending.current = null;
        setSaveError(null);
        setSaveState("saved");
        return;
      }
      const body = await res.json().catch(() => ({}));
      setSaveError(res.status === 401 ? "You were signed out — sign in again, then retry." : (body.error ?? "Could not save."));
      setSaveState("error");
    } catch {
      if (mine !== seq.current) return;
      setSaveError("No connection. Your changes are kept on this page — retry when you are back online.");
      setSaveState("error");
    }
  }

  // Debounced autosave.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const payload = { templateId, data, design };
    pending.current = payload;
    setSaveState("saving");
    const t = setTimeout(() => void persist(payload), 1200);
    return () => clearTimeout(t);
  }, [data, templateId, design]);

  // Never lose the last few seconds of typing: flush when the tab is hidden or closed,
  // and warn if the student tries to leave with changes the server has not confirmed.
  useEffect(() => {
    const flush = () => {
      if (pending.current) void persist(pending.current, true);
    };
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (pending.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, []);

  function patch(update: (d: ResumeData) => ResumeData) {
    setData((d) => update(structuredClone(d)));
  }

  /** Checks with the server before a download; the first one picks the free template. */
  async function allowDownload() {
    if (isPro) return true;
    const res = await fetch("/api/v1/builder/download", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ templateId }),
    }).catch(() => null);
    if (!res?.ok) {
      const body = await res?.json().catch(() => ({}));
      toast.error(body?.error ?? "Couldn't download. Please try again.");
      return false;
    }
    setFreeTemplate(templateId);
    return true;
  }

  function pickTemplate(id: string) {
    setTemplateId(id);
    // New look, same content and same section order.
    setDesign((d) => ({ ...defaultDesign(id), order: d.order, hidden: d.hidden }));
  }

  // The score recomputes while typing but never blocks the keystroke.
  const deferredData = useDeferredValue(data);
  const deferredDesign = useDeferredValue(design);
  const deferredJd = useDeferredValue(jd);
  const result = useMemo(() => scoreResume(deferredData, deferredDesign, deferredJd), [deferredData, deferredDesign, deferredJd]);

  function goTo(section: string) {
    setTab("content");
    setShowPreview(false);
    // Wait for the editor to be visible before scrolling to it.
    requestAnimationFrame(() => document.getElementById(`sec-${section}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  const own = hasOwnContent(data);
  const previewData = own ? data : SAMPLE_RESUME;

  const badChars = useMemo(() => unsupportedCharacters(deferredData), [deferredData]);
  const fixable = badChars.some((ch) => fixSymbols(ch) !== ch);

  function fixAllSymbols() {
    setData((d) => JSON.parse(fixSymbols(JSON.stringify(d))) as ResumeData);
    toast.success("Replaced look-alike symbols with plain text");
  }

  const scoreTone = result.score >= 70 ? "text-success" : result.score >= 40 ? "text-warning" : "text-destructive";

  return (
    <div className="space-y-4 pb-20 lg:pb-0">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setTab("score");
            setShowPreview(false);
          }}
          className="flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-3 text-sm shadow-sm hover:bg-muted"
          aria-label={`ATS score ${result.score} out of 100. Open score details`}
        >
          <ScoreRing value={result.score} size={32} stroke={4} unit="" />
          <span>
            <span className={cn("font-semibold tabular-nums", scoreTone)}>{result.score}</span>
            <span className="text-muted-foreground"> ATS score</span>
          </span>
        </button>
        <div className="flex items-center gap-2">
          {saveState === "error" && (
            <Button size="sm" variant="outline" onClick={() => pending.current && void persist(pending.current)}>
              <RefreshCw className="size-3.5" /> Retry
            </Button>
          )}
          <Badge variant={saveState === "error" ? "destructive" : "outline"} aria-live="polite">
            {saveState === "saving" ? "Saving..." : saveState === "saved" ? "Saved" : saveState === "error" ? "Not saved" : "Autosave on"}
          </Badge>
        </div>
      </div>

      {saveState === "error" && saveError && (
        <p role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" /> {saveError}
        </p>
      )}

      {showPrefilled && (
        <div className="flex items-start gap-2 rounded-lg border bg-muted/50 px-3 py-2 text-sm">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" />
          <p className="flex-1">We filled in your name, contact and college from your profile. Add your skills and projects to finish.</p>
          <button type="button" aria-label="Dismiss" onClick={() => setShowPrefilled(false)} className="rounded p-0.5 text-muted-foreground hover:text-foreground">
            <X className="size-4" />
          </button>
        </div>
      )}

      {!isPro && (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-primary/30 bg-accent px-3 py-2 text-sm text-accent-foreground">
          <Lock className="size-4 shrink-0" aria-hidden />
          {freeTemplate
            ? `Free plan: your resume is ${getTemplate(freeTemplate).name}. You can preview every template.`
            : "Free plan: preview every template. The first one you download becomes your free resume."}
          <Link href="/dashboard/billing" className="font-semibold underline">
            Pro downloads all for {PRO_PRICE}
          </Link>
        </p>
      )}

      {badChars.length > 0 && (
        <div role="alert" className="flex flex-wrap items-start gap-2 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
          <p className="min-w-0 flex-1">
            The PDF can&apos;t draw {badChars.length > 1 ? "these characters" : "this character"}:{" "}
            <span className="font-mono">{badChars.slice(0, 8).join(" ")}</span>. They would print as blanks and an ATS may misread them.
          </p>
          {fixable && (
            <Button size="sm" variant="outline" onClick={fixAllSymbols}>
              Replace symbols
            </Button>
          )}
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        {/* ── Editor ─────────────────────────────────────────────── */}
        <div className={cn("min-w-0 space-y-4", showPreview && "hidden lg:block")}>
          <div role="tablist" aria-label="Builder sections" className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-colors",
                  tab === t.id ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <t.icon className="size-4" /> {t.label}
              </button>
            ))}
          </div>

          {tab === "content" && <ContentEditor data={data} patch={patch} />}
          {tab === "design" && (
            <DesignPanel
              data={previewData}
              sample={!own}
              onOpenPreview={() => setShowPreview(true)}
              templateId={templateId}
              design={design}
              freeTemplateId={isPro ? null : freeTemplate}
              onTemplate={pickTemplate}
              onDesign={setDesign}
              onReset={() => setDesign((d) => ({ ...defaultDesign(templateId), order: d.order, hidden: d.hidden }))}
            />
          )}
          {tab === "score" && <ScorePanel result={result} jd={jd} onJd={setJd} onFix={goTo} />}
        </div>

        {/* ── Preview ────────────────────────────────────────────── */}
        <div className={cn("min-w-0 lg:sticky lg:top-4", !showPreview && "hidden lg:block")}>
          <PdfPreview
            data={data}
            templateId={templateId}
            design={design}
            exact={exact}
            onExact={setExact}
            pages={own ? pages : 1}
            sample={!own}
            locked={!canDownloadTemplate(templateId, freeTemplate, isPro)}
            allowDownload={allowDownload}
          >
            <div className="max-h-[78vh] overflow-auto rounded-lg border bg-muted p-2 sm:p-3 lg:max-h-[calc(100vh-9rem)]">
              <div className="overflow-hidden rounded shadow-md">
                <ResumeHtml data={previewData} templateId={templateId} design={design} onPages={setPages} pageGuides />
              </div>
            </div>
          </PdfPreview>
        </div>
      </div>

      {/* Phone: switch between editing and the finished PDF. */}
      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 px-3 pb-3 lg:hidden">
        <div className="mx-auto grid max-w-xl grid-cols-2 gap-1 rounded-2xl border bg-background/95 p-1 shadow-lg backdrop-blur">
          <button
            type="button"
            aria-pressed={!showPreview}
            onClick={() => setShowPreview(false)}
            className={cn("flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-medium", !showPreview ? "bg-primary text-primary-foreground" : "text-muted-foreground")}
          >
            <FileText className="size-4" /> Edit
          </button>
          <button
            type="button"
            aria-pressed={showPreview}
            onClick={() => setShowPreview(true)}
            className={cn("flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-medium", showPreview ? "bg-primary text-primary-foreground" : "text-muted-foreground")}
          >
            <Eye className="size-4" /> Preview &amp; download
          </button>
        </div>
      </div>
    </div>
  );
}
