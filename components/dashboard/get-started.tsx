import Link from "next/link";
import { Check } from "lucide-react";

export type Step = { label: string; href: string; done: boolean };

export function GetStarted({ steps }: { steps: Step[] }) {
  const done = steps.filter((s) => s.done).length;
  return (
    <section className="flex flex-col rounded-2xl border bg-card p-5 sm:p-6" aria-labelledby="get-started">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="get-started" className="font-heading text-lg font-semibold">
          Get started
        </h2>
        <span className="text-sm text-muted-foreground tabular-nums">
          {done} of {steps.length} done
        </span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(done / steps.length) * 100}%` }} />
      </div>
      <ul className="mt-3 flex flex-1 flex-col justify-around">
        {steps.map((step) => (
          <li key={step.href}>
            <Link href={step.href} className="flex items-center gap-3 rounded-xl px-1 py-2.5 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
              <span
                className={`grid size-6 shrink-0 place-items-center rounded-full border-2 ${
                  step.done ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/30"
                }`}
              >
                {step.done && <Check className="size-3.5" aria-hidden />}
              </span>
              <span className={step.done ? "text-muted-foreground line-through" : undefined}>
                {step.label}
                {step.done && <span className="sr-only"> (done)</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
