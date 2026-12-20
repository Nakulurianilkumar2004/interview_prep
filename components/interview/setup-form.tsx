"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, FileCheck2, Upload } from "lucide-react";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger } from "@/components/ui/select";
import {
  ANSWER_MODE_KEY,
  DIFFICULTIES,
  INTERVIEW_ROLES,
  INTERVIEW_TYPES,
  MAIN_QUESTIONS,
  MAX_FOLLOW_UPS_PER_INTERVIEW,
  POPULAR_ROLES,
  ROLE_GROUPS,
  ROUND_HINTS,
  type Difficulty,
  type InterviewRole,
  type InterviewType,
} from "@/lib/interview/config";
import { COMPANY_PACKS, type CompanyId } from "@/lib/prep/companies";
import { PRO_PASS, PRO_PRICE } from "@/lib/billing/limits";

const ANSWER_MODES = { speak: "Speak", type: "Type" } as const;
type AnswerMode = keyof typeof ANSWER_MODES;

/** A set of radio buttons drawn as chips, cards or a segmented switch. */
function Choices<T extends string>({
  legend,
  name,
  value,
  onChange,
  options,
  className,
  optionClass,
}: {
  legend: string;
  name: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; content: ReactNode }[];
  className: string;
  optionClass: (checked: boolean) => string;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2.5 text-sm font-semibold">{legend}</legend>
      <div className={className}>
        {options.map((o) => (
          <label
            key={o.value}
            className={`cursor-pointer text-sm outline-none transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50 ${optionClass(o.value === value)}`}
          >
            <input type="radio" name={name} value={o.value} checked={o.value === value} onChange={() => onChange(o.value)} className="sr-only" />
            {o.content}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const selected = "border-primary bg-accent text-accent-foreground";
const idle = "border-border hover:border-primary/40";
const segment = (checked: boolean) =>
  `flex-1 rounded-lg px-3 py-2.5 text-center font-semibold ${checked ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground"}`;

export function SetupForm({
  hasSavedResume,
  isPro,
  left,
  company,
  children,
}: {
  hasSavedResume: boolean;
  isPro: boolean;
  /** Interviews left on the current pass; always 0 without one. */
  left: number;
  /** Set when the student came from a company prep pack. */
  company?: CompanyId;
  /** Shown under the summary card, e.g. recent interviews. */
  children?: ReactNode;
}) {
  const router = useRouter();
  const [role, setRole] = useState<InterviewRole>("software");
  const [type, setType] = useState<InterviewType>(company ? "technical" : "hr");
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [mode, setMode] = useState<AnswerMode>("speak");
  const [starting, setStarting] = useState(false);
  const [resume, setResume] = useState<{ name: string; text: string } | null>(null);
  const [reading, setReading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const otherRole = !(POPULAR_ROLES as readonly string[]).includes(role);
  const canStart = left > 0 && !reading && !starting && (resume !== null || hasSavedResume);

  async function upload(file: File) {
    setReading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/v1/ats/parse-pdf", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      setResume({ name: file.name, text: data.rawText });
    } catch (err) {
      toast.error((err instanceof Error && err.message) || "Couldn't read that PDF");
    } finally {
      setReading(false);
    }
  }

  async function start() {
    setStarting(true);
    try {
      localStorage.setItem(ANSWER_MODE_KEY, mode);
      const res = await fetch("/api/v1/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, type, difficulty, company, resumeText: resume?.text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push(`/dashboard/interview/${data.id}`);
    } catch (err) {
      toast.error(err instanceof Error && err.message ? err.message : "Couldn't start the interview");
      setStarting(false);
    }
  }

  const hint =
    left === 0
      ? isPro
        ? "You've used all the interviews on this pass."
        : `Mock interviews are part of Pro: ${PRO_PASS.interviewCredits} interviews for ${PRO_PRICE}.`
      : starting
        ? "Writing your questions…"
        : resume
          ? "Ready when you are."
          : hasSavedResume
            ? "Uses your saved Resume Builder resume unless you upload one."
            : "Upload your resume to start.";

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,23rem)]">
      <div className="space-y-7 rounded-2xl border bg-card p-4 sm:p-7">
        {company && (
          <p className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground">
            {COMPANY_PACKS[company].name}-style interview
            <Link href="/dashboard/interview" className="font-medium underline">
              Remove
            </Link>
          </p>
        )}
        <div>
          <p className="mb-2.5 text-sm font-semibold">1. Your resume</p>
          <input
            ref={fileInput}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={reading || starting}
            onClick={() => fileInput.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const file = e.dataTransfer.files[0];
              if (file) void upload(file);
            }}
            className={`flex w-full items-center gap-4 rounded-2xl border border-dashed p-4 text-left outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-5 ${
              dragging || resume ? "border-primary bg-accent" : "border-primary/30 bg-background hover:border-primary/60"
            }`}
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-primary">
              {resume ? <FileCheck2 className="size-5" aria-hidden /> : <Upload className="size-5" aria-hidden />}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold break-words">
                {reading ? "Reading your resume…" : resume ? resume.name : "Drop your resume here, or click to upload"}
              </span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                {resume ? "Click to choose a different PDF." : "PDF, up to 4 MB. Questions are written from it."}
              </span>
            </span>
          </button>
        </div>

        <div>
          <Choices
            legend="2. Role you're preparing for"
            name="role"
            value={role}
            onChange={setRole}
            options={POPULAR_ROLES.map((r) => ({ value: r as InterviewRole, content: INTERVIEW_ROLES[r] }))}
            className="flex flex-wrap gap-2"
            optionClass={(c) => `rounded-full border px-4 py-2.5 font-medium ${c ? selected : idle}`}
          />
          <Select value={otherRole ? role : null} onValueChange={(v) => v && setRole(v as InterviewRole)}>
            <SelectTrigger
              aria-label="More roles"
              className={`mt-2 h-auto! w-full gap-2 rounded-full px-4 py-2.5 font-medium sm:w-auto ${otherRole ? selected : idle}`}
            >
              {otherRole ? INTERVIEW_ROLES[role] : `More roles (${Object.keys(INTERVIEW_ROLES).length - POPULAR_ROLES.length})`}
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} align="start" className="max-h-80 min-w-64">
              {ROLE_GROUPS.map((group) => {
                const rest = group.roles.filter((r) => !(POPULAR_ROLES as readonly string[]).includes(r));
                return (
                  <SelectGroup key={group.label}>
                    <SelectLabel>{group.label}</SelectLabel>
                    {rest.map((r) => (
                      <SelectItem key={r} value={r} className="py-2">
                        {INTERVIEW_ROLES[r]}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                );
              })}
            </SelectContent>
          </Select>
        </div>

        <Choices
          legend="3. Round"
          name="round"
          value={type}
          onChange={setType}
          options={(Object.keys(INTERVIEW_TYPES) as InterviewType[]).map((t) => ({
            value: t,
            content: (
              <>
                <span className="block font-semibold text-foreground">{INTERVIEW_TYPES[t]}</span>
                <span className="mt-1.5 block leading-snug text-muted-foreground">{ROUND_HINTS[t]}</span>
              </>
            ),
          }))}
          className="grid gap-2 sm:grid-cols-3 sm:gap-3"
          optionClass={(c) => `rounded-2xl border p-4 ${c ? selected : idle}`}
        />

        <div className="grid gap-7 sm:grid-cols-2 sm:gap-6">
          <Choices
            legend="4. Difficulty"
            name="difficulty"
            value={difficulty}
            onChange={setDifficulty}
            options={(Object.keys(DIFFICULTIES) as Difficulty[]).map((d) => ({ value: d, content: DIFFICULTIES[d] }))}
            className="flex gap-1 rounded-xl bg-muted p-1"
            optionClass={segment}
          />
          <Choices
            legend="5. How you'll answer"
            name="mode"
            value={mode}
            onChange={setMode}
            options={(Object.keys(ANSWER_MODES) as AnswerMode[]).map((m) => ({ value: m, content: ANSWER_MODES[m] }))}
            className="flex gap-1 rounded-xl bg-muted p-1"
            optionClass={segment}
          />
        </div>

        <details className="border-t pt-5 text-sm">
          <summary className="cursor-pointer font-semibold text-muted-foreground">How your data is used</summary>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            Email addresses, links, phone numbers and your account name are removed before your resume goes to our AI
            provider (Google), and the file is not stored. Google may use what we send to improve its products. We save
            your questions, answers and report. Speaking uses your browser&apos;s speech recognition, which may send
            audio to the browser maker.
          </p>
        </details>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          {left === 0 ? (
            <Link
              href="/dashboard/billing"
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground outline-none transition-opacity hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {isPro ? "Buy another pass" : "Upgrade to Pro"} <ArrowRight className="size-4" aria-hidden />
            </Link>
          ) : (
          <button
            type="button"
            onClick={start}
            disabled={!canStart}
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground outline-none transition-opacity hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {starting ? "Preparing…" : "Start interview"} <ArrowRight className="size-4" aria-hidden />
          </button>
          )}
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {hint}
          </p>
        </div>
      </div>

      <div className="space-y-5">
        <section className="rounded-2xl bg-linear-to-br from-[#2b1d72] via-[#4a2fb8] to-[#3b2699] p-5 text-white sm:p-6 dark:ring-1 dark:ring-white/10" aria-label="Your interview">
          <p className="text-xs font-semibold tracking-wider text-violet-200 uppercase">Your interview</p>
          <p className="mt-3 font-heading text-2xl font-bold">{INTERVIEW_ROLES[role]}</p>
          <ul className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-violet-100">
            {[INTERVIEW_TYPES[type], DIFFICULTIES[difficulty], mode === "speak" ? "Spoken answers" : "Typed answers"].map((chip) => (
              <li key={chip} className="rounded-full bg-violet-500/30 px-3 py-1.5">
                {chip}
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2.5 border-t border-violet-400/30 pt-4 text-sm">
            {[
              ["Questions", `${MAIN_QUESTIONS} + up to ${MAX_FOLLOW_UPS_PER_INTERVIEW} follow-ups`],
              ["Time per answer", "about 2 min"],
              ["Left on your pass", isPro ? String(left) : "Pro only"],
            ].map(([term, detail]) => (
              <div key={term} className="flex justify-between gap-3">
                <dt className="text-violet-100/90">{term}</dt>
                <dd className="text-right font-semibold">{detail}</dd>
              </div>
            ))}
          </dl>
        </section>
        {children}
      </div>
    </div>
  );
}
