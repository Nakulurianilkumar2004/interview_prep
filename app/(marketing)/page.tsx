import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Calculator,
  Check,
  ChevronDown,
  Code2,
  FileText,
  Flame,
  Mic,
  ScanSearch,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { PlanCard, planButton } from "@/components/billing/plan-card";
import { PostCard } from "@/components/marketing/post-card";
import { LaptopArt, RobotArt } from "@/components/dashboard/art";
import { APTITUDE_SECTIONS, TOPICS } from "@/lib/aptitude/bank";
import { FREE_DSA_SLUGS, PRO_PRICE } from "@/lib/billing/limits";
import { FREE_FEATURES, PASSES, PRO_FEATURES } from "@/lib/billing/passes";
import { POSTS } from "@/lib/blog/posts";
import { RESUME_TEMPLATES } from "@/lib/builder/templates";
import { TONES, type Tone } from "@/lib/dashboard/tones";
import { COMPANY_IDS, COMPANY_PACKS, MOCKS_PER_COMPANY } from "@/lib/prep/companies";

const SECTION_COUNT = Object.keys(APTITUDE_SECTIONS).length;

const STATS = [
  { value: "200+", label: "DSA problems" },
  { value: String(TOPICS.length), label: "aptitude topics" },
  { value: String(COMPANY_IDS.length), label: "company packs" },
  { value: String(RESUME_TEMPLATES.length), label: "resume templates" },
];

const FEATURES: { icon: LucideIcon; tone: Tone; title: string; body: string; points: string[] }[] = [
  {
    icon: ScanSearch,
    tone: "violet",
    title: "ATS Resume Analyzer",
    body: "See how your resume reads against the job you want.",
    points: ["Free instant pre-check", "Missing keywords", "3 rewritten STAR bullets"],
  },
  {
    icon: FileText,
    tone: "blue",
    title: "Resume Builder",
    body: "Single-column resumes that applicant-tracking systems can read.",
    points: [`${RESUME_TEMPLATES.length} templates`, "Live ATS score", "Selectable-text PDF"],
  },
  {
    icon: Code2,
    tone: "green",
    title: "DSA Practice",
    body: "Solve in the built-in editor and revise before you forget.",
    points: ["JavaScript and Python", "Company tags", "3, 7 and 15-day revision"],
  },
  {
    icon: Mic,
    tone: "violet",
    title: "Mock Interview",
    body: "Answer questions written from your own projects.",
    points: ["Speak or type", "Score for each answer", "A stronger sample answer"],
  },
  {
    icon: Calculator,
    tone: "orange",
    title: "Aptitude Tests",
    body: "Timed practice with an explanation for every question.",
    points: [`${TOPICS.length} topics in ${SECTION_COUNT} sections`, "Accuracy by topic", "Full mock tests"],
  },
  {
    icon: Building2,
    tone: "blue",
    title: "Company Prep",
    body: "Know the rounds, then practise for them.",
    points: [`${MOCKS_PER_COMPANY} mock tests each`, "Coding problems", "Interview questions"],
  },
];

const STEPS = [
  { title: "Fix your resume", body: "Build it or upload it, then check it against the job description you want." },
  { title: "Practise every day", body: "Solve one problem. The ones you solved come back when it's time to revise." },
  { title: "Rehearse the interview", body: "Answer aloud, read the feedback and try again until it sounds like you." },
];

const FAQS = [
  {
    q: "What can I do for free?",
    a: `One AI resume scan, ${FREE_DSA_SLUGS.length} DSA problems, one resume template to download and one mock test.`,
  },
  {
    q: `Is the ${PRO_PRICE} pass a subscription?`,
    a: "No. You pay once for 30 days by UPI, QR or card. It never renews by itself.",
  },
  {
    q: "Can I use it on my phone?",
    a: "Yes. It runs in your phone's browser, with no app to install. Writing code is more comfortable on a laptop.",
  },
  {
    q: "Is my interview audio saved?",
    a: "We never receive or store your audio. If you answer by speaking, your browser turns it into text and may send the audio to the browser maker to do so.",
  },
  {
    q: "Are these real company question papers?",
    a: "No. The mock tests and questions are our own practice material. We are not affiliated with any company.",
  },
];

const button =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold outline-none transition-all focus-visible:ring-3 focus-visible:ring-violet-300";
const banner = "bg-linear-to-br from-[#2b1d72] via-[#4a2fb8] to-[#3b2699] text-white";

function Heading({ eyebrow, title, children }: { eyebrow: string; title: string; children?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-xs font-bold tracking-widest text-primary uppercase">{eyebrow}</p>
      <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      {children && <p className="mt-3 text-muted-foreground">{children}</p>}
    </div>
  );
}

/** A drawn example of the dashboard — illustration only, not real data. */
function Preview() {
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-md text-[#1c1541]">
      <div className="space-y-3 rounded-3xl bg-[#f6f5fb] p-4 shadow-2xl shadow-black/40 sm:p-5">
        <div className="flex items-center justify-between text-xs font-semibold text-[#5a5676]">
          <span className="rounded-full bg-[#efeaff] px-2.5 py-1">Example dashboard</span>
          <span className="flex items-center gap-1">
            <Flame className="size-4 text-orange-500" /> 12 days
          </span>
        </div>
        <div className={`flex items-center justify-between gap-3 rounded-2xl p-4 ${banner}`}>
          <div>
            <p className="text-[11px] font-bold tracking-wide text-violet-200 uppercase">Continue learning</p>
            <p className="mt-1 font-heading text-lg font-bold">Two Sum</p>
            <p className="text-xs text-violet-200">Arrays &amp; Hashing</p>
          </div>
          <LaptopArt className="w-24 shrink-0" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Problems solved", value: "48", bar: "w-2/5 bg-[#6d4ee8]" },
            { label: "Resume score", value: "82%", bar: "w-4/5 bg-[#22c55e]" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl bg-white p-3">
              <p className="text-xs text-[#5a5676]">{s.label}</p>
              <p className="text-2xl font-extrabold">{s.value}</p>
              <div className="mt-1.5 h-1.5 rounded-full bg-[#ebe7f8]">
                <div className={`h-full rounded-full ${s.bar}`} />
              </div>
            </div>
          ))}
        </div>
        <div className="rounded-2xl bg-white p-3 text-sm">
          <p className="font-bold">Today&apos;s plan</p>
          {["Solve one DSA problem", "Try a mock interview"].map((task, i) => (
            <p key={task} className="mt-2 flex items-center gap-2">
              <span className={`grid size-4 place-items-center rounded-[4px] border ${i === 0 ? "border-[#22c55e] bg-[#22c55e]" : "border-[#c9c4de]"}`}>
                {i === 0 && <Check className="size-3" />}
              </span>
              <span className={i === 0 ? "text-[#5a5676] line-through" : undefined}>{task}</span>
            </p>
          ))}
        </div>
      </div>
      <div className="absolute -bottom-8 -left-4 hidden items-center gap-2 rounded-2xl bg-white p-3 text-sm font-bold shadow-xl motion-safe:animate-float sm:flex">
        <Sparkles className="size-4 text-[#6d4ee8]" /> Feedback on every answer
      </div>
    </div>
  );
}

export default function MarketingHomePage() {
  return (
    <main className="space-y-16 px-4 py-4 sm:space-y-24 sm:px-6 sm:py-8">
      <section className={`relative mx-auto max-w-6xl overflow-hidden rounded-3xl px-5 py-10 sm:px-10 sm:py-16 ${banner}`}>
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-20 size-96 rounded-full bg-fuchsia-500/25 blur-3xl" />
        <div className="relative grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div className="text-center lg:text-left">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold">
              <Sparkles className="size-3.5" aria-hidden /> For Indian students and freshers
            </p>
            <h1 className="mt-5 font-heading text-4xl leading-[1.1] font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Get past the ATS.{" "}
              <span className="bg-linear-to-r from-[#c5b3fd] to-[#f5a3ff] bg-clip-text text-transparent">Get the interview.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-violet-100 sm:text-lg lg:mx-0">
              Resume, DSA, aptitude and interview practice in one place, built around campus placements.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Link href="/register" className={`${button} bg-white text-[#261a72] shadow-lg shadow-black/20 hover:-translate-y-0.5`}>
                Start free <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a href="#features" className={`${button} border border-white/30 hover:bg-white/10`}>
                Explore features
              </a>
            </div>
            <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-violet-100 lg:justify-start">
              {["First AI scan free", "No card to sign up", "No auto-renewal"].map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Check className="size-4 text-emerald-300" aria-hidden /> {item}
                </li>
              ))}
            </ul>
          </div>
          <Preview />
        </div>
      </section>

      <dl className="mx-auto grid max-w-5xl grid-cols-2 gap-3 md:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="flex flex-col-reverse rounded-2xl border bg-card p-4 text-center">
            <dt className="text-sm text-muted-foreground">{s.label}</dt>
            <dd className="font-heading text-3xl font-bold text-primary sm:text-4xl">{s.value}</dd>
          </div>
        ))}
      </dl>

      <section id="features" className="mx-auto max-w-6xl scroll-mt-24">
        <Heading eyebrow="Features" title="Everything for placement season">
          Six tools that work together, from your first resume draft to the HR round.
        </Heading>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border bg-card p-5 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
              <div className="flex items-center gap-3">
                <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${TONES[f.tone].tile}`}>
                  <f.icon className={`size-6 ${TONES[f.tone].icon}`} aria-hidden />
                </span>
                <h3 className="font-heading text-lg font-bold">{f.title}</h3>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{f.body}</p>
              <ul className="mt-4 space-y-2 border-t pt-4 text-sm">
                {f.points.map((point) => (
                  <li key={point} className="flex items-center gap-2">
                    <Check className="size-4 shrink-0 text-primary" aria-hidden /> {point}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl text-center">
        <Heading eyebrow="Company prep" title="Practise for the company you want" />
        <ul className="mt-6 flex flex-wrap justify-center gap-2 sm:gap-3">
          {COMPANY_IDS.map((id) => (
            <li key={id} className="rounded-full border bg-card px-5 py-2.5 font-heading font-bold">
              {COMPANY_PACKS[id].name}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-muted-foreground">
          Our own practice material. Not affiliated with or endorsed by these companies.
        </p>
      </section>

      <section className="mx-auto max-w-6xl">
        <Heading eyebrow="How it works" title="Three steps to placement ready" />
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-2xl border bg-card p-5">
              <span className="grid size-10 place-items-center rounded-full bg-primary font-heading font-bold text-primary-foreground">
                {i + 1}
              </span>
              <h3 className="mt-4 font-heading text-lg font-bold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="pricing" className="mx-auto max-w-3xl scroll-mt-24">
        <Heading eyebrow="Pricing" title="Start free, upgrade when you need to" />
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <PlanCard name="Free" price="₹0" note="forever" features={FREE_FEATURES}>
            <Link href="/register" className={`${planButton} border bg-background`}>
              Start free
            </Link>
          </PlanCard>
          {PASSES.map((pass) => (
            <PlanCard
              key={pass.slug}
              name={pass.name}
              price={`₹${pass.priceInPaise / 100}`}
              note={`one-time · ${pass.durationDays} days`}
              features={[`${pass.durationDays} days of Pro access`, ...PRO_FEATURES]}
            >
              <Link href="/dashboard/billing" className={`${planButton} bg-primary text-primary-foreground`}>
                Get this pass
              </Link>
            </PlanCard>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl">
        <Heading eyebrow="Blog" title="Read before your next drive" />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {POSTS.slice(0, 3).map((post) => (
            <PostCard key={post.slug} post={post} heading="h3" />
          ))}
        </div>
        <p className="mt-5 text-center">
          <Link href="/blog" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary hover:underline">
            All articles <ArrowRight className="size-4" aria-hidden />
          </Link>
        </p>
      </section>

      <section id="faq" className="mx-auto max-w-3xl scroll-mt-24">
        <Heading eyebrow="FAQ" title="Questions students ask" />
        <div className="mt-8 space-y-3">
          {FAQS.map((f) => (
            <details key={f.q} className="group rounded-2xl border bg-card">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl p-4 font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                {f.q}
                <ChevronDown className="size-5 shrink-0 text-primary transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <p className="px-4 pb-4 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={`relative mx-auto max-w-6xl overflow-hidden rounded-3xl p-8 text-center sm:p-12 ${banner}`}>
        <RobotArt className="pointer-events-none absolute right-6 bottom-0 hidden w-28 md:block" />
        <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-4xl">Your placement prep starts today</h2>
        <p className="mt-3 text-violet-100">Create a free account and run your first resume scan.</p>
        <Link href="/register" className={`${button} mt-6 w-full bg-white text-[#261a72] hover:-translate-y-0.5 sm:w-auto`}>
          Create your account <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>
    </main>
  );
}
