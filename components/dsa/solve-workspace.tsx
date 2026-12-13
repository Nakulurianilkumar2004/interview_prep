"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Play,
  Send,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ClientRunner } from "@/lib/dsa/client-exec/run-client";
import { outputsMatch } from "@/lib/dsa/grading";
import { LANGUAGES, LANGUAGE_IDS, type LanguageId } from "@/lib/dsa/languages";
import { DSA_BADGE_INFO, type DsaBadgeType } from "@/components/dsa/badge-info";

// Pinned: Monaco 0.54 and 0.55 log "Canceled: Canceled" on every tap or key press
// in Safari and on iPhone (their clipboard workaround). Re-test there before upgrading.
const MONACO_CDN = "https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs";

async function loadEditor() {
  const mod = await import("@monaco-editor/react");
  mod.loader.config({ paths: { vs: MONACO_CDN } });
  return mod.default;
}

const Editor = dynamic(loadEditor, {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center text-sm text-muted-foreground">Loading editor...</div>
  ),
});

type Problem = {
  id: string;
  slug: string;
  title: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  pattern: string;
  companies: string[];
  description: string;
  constraints: string | null;
  inputFormat: string | null;
  outputFormat: string | null;
  starterCode: string | null;
};

type Example = { id: string; input: string; expected: string };

type Neighbour = { slug: string; title: string } | null;
type Nav = { position: number; total: number; prev: Neighbour; next: Neighbour };

type Submission = {
  id: string;
  language: string;
  status: string;
  passed: number;
  total: number;
  runtimeMs: number | null;
  code: string;
  createdAt: string;
};

type CaseResult = {
  id: string;
  hidden: boolean;
  passed: boolean;
  input?: string;
  expected?: string;
  actual?: string;
  error?: string;
};

type Verdict = {
  submissionId: string;
  status: string;
  passed: number;
  total: number;
  runtimeMs: number | null;
  cases: CaseResult[];
  newBadges: string[];
};

type Output =
  | { kind: "samples"; cases: CaseResult[] }
  | { kind: "custom"; stdout: string; error?: string }
  | { kind: "verdict"; verdict: Verdict }
  | null;

const DIFFICULTY_VARIANT = { EASY: "success", MEDIUM: "warning", HARD: "destructive" } as const;

const STATUS_LABEL: Record<string, string> = {
  ACCEPTED: "Accepted",
  WRONG_ANSWER: "Wrong answer",
  RUNTIME_ERROR: "Runtime error",
  TIME_LIMIT_EXCEEDED: "Time limit exceeded",
  PENDING: "Pending",
};

const storageKey = (slug: string, lang: LanguageId) => `dsa-code:${slug}:${lang}`;

function readSaved(slug: string, lang: LanguageId): string | null {
  try {
    return localStorage.getItem(storageKey(slug, lang));
  } catch {
    return null;
  }
}

export function SolveWorkspace({
  problem,
  examples,
  hiddenCount,
  initialSubmissions,
  alreadySolved,
  nav,
}: {
  problem: Problem;
  examples: Example[];
  hiddenCount: number;
  initialSubmissions: Submission[];
  alreadySolved: boolean;
  nav: Nav;
}) {
  const { resolvedTheme } = useTheme();
  const [language, setLanguage] = useState<LanguageId>("javascript");
  const [codeByLang, setCodeByLang] = useState<Partial<Record<LanguageId, string>>>({});
  const [customInput, setCustomInput] = useState("");
  const [busy, setBusy] = useState<null | "run" | "submit">(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [pythonStatus, setPythonStatus] = useState<"idle" | "loading" | "ready" | "failed">("idle");
  const [output, setOutput] = useState<Output>(null);
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [mobileView, setMobileView] = useState<"problem" | "code">("problem");
  const runners = useRef<Partial<Record<LanguageId, ClientRunner>>>({});

  // Problem-specific JS starter; a generic template for Python.
  const defaultCode = (lang: LanguageId) =>
    lang === "javascript" && problem.starterCode ? problem.starterCode : LANGUAGES[lang].starter;
  const code = codeByLang[language] ?? readSaved(problem.slug, language) ?? defaultCode(language);

  function setCode(value: string) {
    setCodeByLang((prev) => ({ ...prev, [language]: value }));
    try {
      localStorage.setItem(storageKey(problem.slug, language), value);
    } catch {
      /* storage unavailable (private window) — the editor still works */
    }
  }

  useEffect(() => {
    const current = runners.current;
    return () => {
      current.javascript?.dispose();
      current.python?.dispose();
    };
  }, []);

  function getRunner(lang: LanguageId): ClientRunner {
    runners.current[lang] ??= new ClientRunner(lang, lang === "python" ? setPythonStatus : undefined);
    return runners.current[lang]!;
  }

  function pickLanguage(lang: LanguageId) {
    setLanguage(lang);
    setOutput(null);
    if (lang === "python") getRunner("python").warm(); // start the runtime download early
  }

  const langInfo = LANGUAGES[language];

  // ── Run: sample tests, or the custom input if one is provided ──────────
  async function run() {
    setBusy("run");
    setProgress(null);
    try {
      const inputs = customInput.trim()
        ? [{ id: "custom", input: customInput, expected: null as string | null }]
        : examples.map((e) => ({ id: e.id, input: e.input, expected: e.expected as string | null }));

      const cases: CaseResult[] = [];
      let customResult: { stdout: string; error?: string } | null = null;

      for (const [i, t] of inputs.entries()) {
        setProgress(`Running ${i + 1}/${inputs.length}...`);
        const r = await getRunner(language).runOne(code, t.input);
        const stdout = r.stdout;
        const error = r.timedOut ? "Time limit exceeded" : r.error;

        if (t.expected === null) customResult = { stdout, error };
        else
          cases.push({
            id: t.id,
            hidden: false,
            input: t.input,
            expected: t.expected,
            actual: stdout,
            error,
            passed: !error && outputsMatch(stdout, t.expected),
          });
      }

      setOutput(customResult ? { kind: "custom", ...customResult } : { kind: "samples", cases });
    } finally {
      setBusy(null);
      setProgress(null);
    }
  }

  // ── Submit: every test case, graded by the server ──────────────────────
  async function submit() {
    setBusy("submit");
    setProgress("Submitting...");
    try {
      const testsRes = await fetch(`/api/v1/dsa/problems/${problem.slug}/test-cases`);
      const testsData = await testsRes.json();
      if (!testsRes.ok) {
        toast.error(testsData.error ?? "Could not load test cases");
        return;
      }
      const results = await getRunner(language).runAll(code, testsData.tests, (done, total) =>
        setProgress(`Running test ${done}/${total}...`),
      );
      setProgress("Grading...");
      const res = await fetch("/api/v1/dsa/submit-client", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemId: problem.id,
          language,
          code,
          results: results.map((r) => ({
            testCaseId: r.testCaseId,
            stdout: r.stdout.slice(0, 100_000),
            error: r.error?.slice(0, 2_000),
            timedOut: r.timedOut,
            runtimeMs: r.runtimeMs,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Submission failed");
        return;
      }
      const verdict = data as Verdict;
      setOutput({ kind: "verdict", verdict });
      setSubmissions((prev) => [
        {
          id: verdict.submissionId,
          language,
          status: verdict.status,
          passed: verdict.passed,
          total: verdict.total,
          runtimeMs: verdict.runtimeMs,
          code,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 10));

      if (verdict.status === "ACCEPTED") {
        toast.success("Accepted — marked as solved");
        for (const b of verdict.newBadges) {
          toast.success(`New badge: ${DSA_BADGE_INFO[b as DsaBadgeType]?.label ?? b}`);
        }
      }
    } finally {
      setBusy(null);
      setProgress(null);
    }
  }

  const solved = alreadySolved || submissions.some((s) => s.status === "ACCEPTED");
  const editorTheme = resolvedTheme === "dark" ? "vs-dark" : "light";
  const languageOptions = useMemo(() => LANGUAGE_IDS.map((id) => LANGUAGES[id]), []);

  const problemPanel = (
    <Tabs defaultValue="description" className="min-h-0">
      <TabsList>
        <TabsTrigger value="description">Problem</TabsTrigger>
        <TabsTrigger value="submissions">Submissions ({submissions.length})</TabsTrigger>
      </TabsList>

      <TabsContent value="description" className="space-y-4 pt-3 text-sm">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight">{problem.title}</h1>
            {solved && <Badge variant="success">Solved</Badge>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={DIFFICULTY_VARIANT[problem.difficulty]}>{problem.difficulty.toLowerCase()}</Badge>
            <Badge variant="outline">{problem.pattern}</Badge>
            {problem.companies.slice(0, 4).map((c) => (
              <Badge key={c} variant="outline" className="font-normal">{c}</Badge>
            ))}
          </div>
        </div>

        <p className="whitespace-pre-wrap leading-relaxed">{problem.description}</p>

        {problem.inputFormat && (
          <Section title="Input">{problem.inputFormat}</Section>
        )}
        {problem.outputFormat && (
          <Section title="Output">{problem.outputFormat}</Section>
        )}
        {problem.constraints && <Section title="Constraints">{problem.constraints}</Section>}

        <div className="space-y-2">
          <h2 className="font-semibold">Examples</h2>
          {examples.map((e, i) => (
            <div key={e.id} className="grid gap-2 rounded-lg border p-3 sm:grid-cols-2">
              <div>
                <p className="mb-1 text-xs text-muted-foreground">Input {i + 1}</p>
                <pre className="whitespace-pre-wrap font-mono text-xs">{e.input}</pre>
              </div>
              <div>
                <p className="mb-1 text-xs text-muted-foreground">Expected output</p>
                <pre className="whitespace-pre-wrap font-mono text-xs">{e.expected}</pre>
              </div>
            </div>
          ))}
          {hiddenCount > 0 && (
            <p className="text-xs text-muted-foreground">
              + {hiddenCount} hidden test case{hiddenCount > 1 ? "s" : ""} checked on Submit.
            </p>
          )}
        </div>
      </TabsContent>

      <TabsContent value="submissions" className="space-y-2 pt-3">
        {submissions.length === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">No submissions yet.</p>
        )}
        {submissions.map((s) => (
          <Card key={s.id}>
            <CardContent className="flex items-center justify-between gap-2 py-3">
              <div className="space-y-0.5 text-sm">
                <div className="flex items-center gap-2">
                  <Badge variant={s.status === "ACCEPTED" ? "success" : "destructive"}>
                    {STATUS_LABEL[s.status] ?? s.status}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {LANGUAGES[s.language as LanguageId]?.label ?? s.language} · {s.passed}/{s.total}
                    {s.runtimeMs !== null && ` · ${s.runtimeMs} ms`}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {new Date(s.createdAt).toLocaleString()}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  // Older submissions in languages we no longer support fall back to JavaScript.
                  const lang = (s.language in LANGUAGES ? s.language : "javascript") as LanguageId;
                  setLanguage(lang);
                  setCodeByLang((prev) => ({ ...prev, [lang]: s.code }));
                  setMobileView("code");
                }}
              >
                Load code
              </Button>
            </CardContent>
          </Card>
        ))}
      </TabsContent>
    </Tabs>
  );

  const editorPanel = (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Select
          value={language}
          items={languageOptions.map((l) => ({ value: l.id, label: l.label }))}
          onValueChange={(v) => v && pickLanguage(v as LanguageId)}
        >
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {languageOptions.map((l) => (
              <SelectItem key={l.id} value={l.id}>
                {l.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          {language === "python" && pythonStatus === "loading" && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Loader2 className="size-3 animate-spin" /> Loading Python runtime...
            </span>
          )}
          <Button size="sm" variant="ghost" onClick={() => { setCode(defaultCode(language)); setOutput(null); }}>
            Reset
          </Button>
          <Button size="sm" variant="outline" disabled={busy !== null} onClick={run}>
            {busy === "run" ? <Loader2 className="size-3.5 animate-spin" /> : <Play className="size-3.5" />}
            Run
          </Button>
          <Button size="sm" disabled={busy !== null} onClick={submit}>
            {busy === "submit" ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
            Submit
          </Button>
        </div>
      </div>

      <div className="h-[380px] overflow-hidden rounded-lg border">
        <Editor
          height="100%"
          language={langInfo.monaco}
          value={code}
          theme={editorTheme}
          onChange={(v) => setCode(v ?? "")}
          options={{ minimap: { enabled: false }, fontSize: 13, scrollBeyondLastLine: false, automaticLayout: true, tabSize: 2 }}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="custom-input" className="text-xs text-muted-foreground">
          Custom input (optional — leave empty to run the examples)
        </label>
        <Textarea
          id="custom-input"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          className="min-h-16 font-mono text-xs"
          placeholder={examples[0]?.input}
        />
      </div>

      {progress && <p className="text-xs text-muted-foreground">{progress}</p>}
      <OutputPanel output={output} />
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl space-y-3">
      <div className="flex items-center justify-between gap-2">
        <Button size="sm" variant="ghost" render={<Link href="/dashboard/dsa" />}>
          <ArrowLeft className="size-4" /> All problems
        </Button>
        <div className="flex items-center gap-1">
          {nav.prev ? (
            <Button size="icon" variant="ghost" aria-label={`Previous: ${nav.prev.title}`} title={nav.prev.title} render={<Link href={`/dashboard/dsa/${nav.prev.slug}`} />}>
              <ChevronLeft className="size-4" />
            </Button>
          ) : (
            <Button size="icon" variant="ghost" disabled aria-label="No previous problem">
              <ChevronLeft className="size-4" />
            </Button>
          )}
          {nav.position > 0 && (
            <span className="min-w-14 text-center text-xs tabular-nums text-muted-foreground">
              {nav.position} / {nav.total}
            </span>
          )}
          {nav.next ? (
            <Button size="icon" variant="ghost" aria-label={`Next: ${nav.next.title}`} title={nav.next.title} render={<Link href={`/dashboard/dsa/${nav.next.slug}`} />}>
              <ChevronRight className="size-4" />
            </Button>
          ) : (
            <Button size="icon" variant="ghost" disabled aria-label="No next problem">
              <ChevronRight className="size-4" />
            </Button>
          )}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 lg:hidden" role="tablist" aria-label="Problem or code">
        <Button size="sm" role="tab" aria-selected={mobileView === "problem"} variant={mobileView === "problem" ? "default" : "outline"} onClick={() => setMobileView("problem")}>
          Problem
        </Button>
        <Button size="sm" role="tab" aria-selected={mobileView === "code"} variant={mobileView === "code" ? "default" : "outline"} onClick={() => setMobileView("code")}>
          Code
        </Button>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className={mobileView === "problem" ? "" : "hidden lg:block"}>{problemPanel}</div>
        <div className={mobileView === "code" ? "" : "hidden lg:block"}>{editorPanel}</div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <h2 className="font-semibold">{title}</h2>
      <p className="whitespace-pre-wrap text-muted-foreground">{children}</p>
    </div>
  );
}

function OutputPanel({ output }: { output: Output }) {
  if (!output) return null;

  if (output.kind === "custom") {
    return (
      <Card>
        <CardContent className="space-y-2 py-3">
          <p className="text-xs font-semibold">Output</p>
          {output.error ? (
            <pre className="whitespace-pre-wrap font-mono text-xs text-destructive">{output.error}</pre>
          ) : (
            <pre className="whitespace-pre-wrap font-mono text-xs">{output.stdout || "(no output)"}</pre>
          )}
        </CardContent>
      </Card>
    );
  }

  const isVerdict = output.kind === "verdict";
  const cases = isVerdict ? output.verdict.cases : output.cases;

  return (
    <Card className={isVerdict ? (output.verdict.status === "ACCEPTED" ? "border-success/50" : "border-destructive/50") : undefined}>
      <CardContent className="space-y-3 py-3">
        {isVerdict && (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={output.verdict.status === "ACCEPTED" ? "success" : "destructive"}>
              {STATUS_LABEL[output.verdict.status] ?? output.verdict.status}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {output.verdict.passed}/{output.verdict.total} tests passed
              {output.verdict.runtimeMs !== null && ` · ${output.verdict.runtimeMs} ms`}
            </span>
          </div>
        )}
        {!isVerdict && <p className="text-xs font-semibold">Example results</p>}

        <div className="space-y-2">
          {cases.map((c, i) => (
            <div key={c.id} className="rounded-lg border p-2.5 text-xs">
              <div className="flex items-center gap-2 font-medium">
                {c.passed ? <CheckCircle2 className="size-4 text-success" /> : <XCircle className="size-4 text-destructive" />}
                {c.hidden ? `Hidden test ${i + 1}` : `Test ${i + 1}`} — {c.passed ? "passed" : "failed"}
              </div>
              {!c.hidden && !c.passed && (
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  <Field label="Input" value={c.input} />
                  <Field label="Expected" value={c.expected} />
                  <Field label="Your output" value={c.error ?? c.actual} error={Boolean(c.error)} />
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function Field({ label, value, error }: { label: string; value?: string; error?: boolean }) {
  return (
    <div>
      <p className="mb-0.5 text-muted-foreground">{label}</p>
      <pre className={`whitespace-pre-wrap font-mono ${error ? "text-destructive" : ""}`}>{value || "(empty)"}</pre>
    </div>
  );
}
