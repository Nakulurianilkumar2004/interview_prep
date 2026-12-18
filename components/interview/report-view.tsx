import Link from "next/link";
import { ArrowRight, Lightbulb, ThumbsUp } from "lucide-react";
import type { InterviewReport } from "@/lib/ai/schemas/interview";
import type { Turn } from "@/lib/interview/flow";
import { TONES, type Tone } from "@/lib/dashboard/tones";

function Points({ title, items, icon: Icon, tone }: { title: string; items: string[]; icon: typeof ThumbsUp; tone: Tone }) {
  return (
    <section className="rounded-2xl border bg-card p-5">
      <div className="flex items-center gap-3">
        <span className={`grid size-9 place-items-center rounded-xl ${TONES[tone].tile}`}>
          <Icon className={`size-4 ${TONES[tone].icon}`} aria-hidden />
        </span>
        <h2 className="font-heading text-base font-semibold">{title}</h2>
      </div>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

const scoreTone = (score: number): Tone => (score >= 7 ? "green" : score >= 4 ? "amber" : "rose");

export function InterviewReportView({ report, turns }: { report: InterviewReport; turns: Turn[] }) {
  return (
    <div className="space-y-5">
      <section className="flex flex-col items-start gap-5 rounded-2xl bg-linear-to-br from-[#2b1d72] via-[#4a2fb8] to-[#3b2699] p-5 text-white sm:flex-row sm:items-center sm:p-7 dark:ring-1 dark:ring-white/10">
        <div
          className="grid size-28 shrink-0 place-items-center rounded-full"
          style={{ background: `conic-gradient(#c4b5fd ${report.overallScore * 3.6}deg, rgb(167 139 250 / 0.25) 0)` }}
        >
          <div className="grid size-22 place-items-center rounded-full bg-[#2f1d80]">
            <p className="text-center">
              <span className="block font-heading text-3xl font-bold tabular-nums">{report.overallScore}</span>
              <span className="text-xs text-violet-200">out of 100</span>
            </p>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wider text-violet-200 uppercase">Your result</p>
          <p className="mt-2 leading-relaxed text-violet-50">{report.summary}</p>
          <Link href="/dashboard/interview" className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-[#261a72] hover:bg-violet-50">
            Practise again <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <Points title="What went well" items={report.strengths} icon={ThumbsUp} tone="green" />
        <Points title="What to improve" items={report.improvements} icon={Lightbulb} tone="amber" />
      </div>

      <h2 className="pt-2 font-heading text-xl font-semibold">Question by question</h2>
      {report.answers.map((a, i) => (
        <section key={i} className="space-y-3 rounded-2xl border bg-card p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="min-w-0 text-sm font-semibold break-words">
              {i + 1}. {turns[i]?.question}
            </h3>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${TONES[scoreTone(a.score)].tile} ${TONES[scoreTone(a.score)].icon}`}>
              {a.score}/10
            </span>
          </div>
          <p className="text-sm break-words text-muted-foreground">
            <span className="font-medium text-foreground">You said: </span>
            {turns[i]?.answer || "Skipped"}
          </p>
          <p className="text-sm">{a.feedback}</p>
          {a.betterAnswer && (
            <p className="rounded-xl bg-accent p-3 text-sm break-words text-accent-foreground">
              <span className="font-semibold">A stronger answer: </span>
              {a.betterAnswer}
            </p>
          )}
        </section>
      ))}
    </div>
  );
}
