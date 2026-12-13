import Link from "next/link";
import { ArrowRight, Check, Code2, FileText, Mic, ScanSearch } from "lucide-react";
import { FREE_DSA_SLUGS, PRO_PRICE } from "@/lib/billing/limits";
import { RESUME_TEMPLATES } from "@/lib/builder/templates";
import { TONES, type Tone } from "@/lib/dashboard/tones";

const FEATURES: { icon: typeof Code2; tone: Tone; title: string; body: string }[] = [
  {
    icon: ScanSearch,
    tone: "indigo",
    title: "ATS Resume Analyzer",
    body: "A free instant pre-check, then an AI report with your ATS score, missing keywords and 3 tailored STAR bullets that never invent numbers.",
  },
  {
    icon: Mic,
    tone: "violet",
    title: "Mock Interview",
    body: "Upload your resume and answer questions about your own projects, by voice or typing. Get a score and a stronger answer for each.",
  },
  {
    icon: Code2,
    tone: "green",
    title: "DSA Practice",
    body: "200+ company-tagged problems with a built-in editor, test cases and a 3 / 7 / 15-day revision queue.",
  },
  {
    icon: FileText,
    tone: "rose",
    title: "Resume Builder",
    body: `${RESUME_TEMPLATES.length} single-column templates, all open to preview, exported as selectable-text PDFs that ATS can read.`,
  },
];

const STEPS = [
  { title: "Fix your resume", body: "Build it or upload it, then check it against the job description you want." },
  { title: "Practise every day", body: "Solve one problem. The ones you solved come back when it's time to revise." },
  { title: "Rehearse the interview", body: "Answer aloud, read the feedback and try again until it sounds like you." },
];

const primary =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-indigo-300";

/** A drawn example of the interview screen — illustration only, not real data. */
function Preview() {
  return (
    <div aria-hidden className="rounded-2xl bg-white p-5 text-slate-900 shadow-2xl shadow-black/30 sm:p-6">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium">Example</span>
        <span>Question 2 of 5</span>
      </div>
      <p className="mt-4 font-heading text-lg font-semibold">Why did you choose that database for your project?</p>
      <div className="mt-4 rounded-xl border border-slate-200 p-3 text-sm leading-relaxed text-slate-600">
        I needed relations between books and members, so I picked PostgreSQL and added an index on…
      </div>
      <div className="mt-3 flex items-center gap-2 text-sm font-medium text-rose-600">
        <span className="grid size-8 place-items-center rounded-full bg-rose-100">
          <Mic className="size-4" />
        </span>
        Listening…
      </div>
      <div className="mt-4 rounded-xl bg-indigo-50 p-3 text-sm text-indigo-950">
        <span className="font-semibold">Feedback:</span> Clear reason. Add one result, such as what the index changed.
      </div>
    </div>
  );
}

export default function MarketingHomePage() {
  return (
    <main className="space-y-16 px-4 py-6 sm:space-y-24 sm:px-6 sm:py-8">
      <section className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-[#1e1b4b] px-5 py-10 text-white sm:px-10 sm:py-14 dark:ring-1 dark:ring-white/10">
        <svg aria-hidden viewBox="0 0 400 400" className="pointer-events-none absolute -top-32 -right-24 size-[26rem] text-indigo-400/25">
          {[90, 140, 190].map((r) => (
            <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="currentColor" />
          ))}
        </svg>
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="text-sm font-medium text-indigo-200">For Indian students and freshers</p>
            <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Get past the ATS. Get the interview.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-indigo-100/90 sm:text-lg">
              Fix your resume, practise DSA and rehearse interviews in one place, built around campus placements.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/register" className={`${primary} bg-white text-[#1e1b4b] hover:bg-indigo-50`}>
                Start free <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href="/pricing" className={`${primary} border border-indigo-400/60 text-indigo-100 hover:bg-white/10`}>
                See pricing
              </Link>
            </div>
            <p className="mt-4 text-sm text-indigo-200">
              Your first AI resume scan is free. Pro is {PRO_PRICE} for 30 days, with no auto-renewal.
            </p>
          </div>
          <Preview />
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl scroll-mt-24">
        <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">Everything for placement season</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border bg-card p-5">
              <span className={`grid size-11 place-items-center rounded-xl ${TONES[f.tone].tile}`}>
                <f.icon className={`size-5 ${TONES[f.tone].icon}`} aria-hidden />
              </span>
              <h3 className="mt-4 font-heading text-base font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl">
        <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">How it works</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-2xl border bg-card p-5">
              <span className="grid size-9 place-items-center rounded-full bg-primary font-heading text-sm font-bold text-primary-foreground">
                {i + 1}
              </span>
              <h3 className="mt-4 font-heading font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl rounded-3xl border bg-card p-6 text-center sm:p-10">
        <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">Start free today</h2>
        <ul className="mx-auto mt-4 flex max-w-2xl flex-col items-start gap-2 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-6">
          {["1 free AI resume scan", `${FREE_DSA_SLUGS.length} DSA problems`, "1 resume template to download", "1 mock test"].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <Check className="size-4 shrink-0 text-primary" aria-hidden /> {item}
            </li>
          ))}
        </ul>
        <Link href="/register" className={`${primary} mt-6 w-full bg-primary text-primary-foreground hover:opacity-90 sm:w-auto`}>
          Create your account <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>
    </main>
  );
}
