import type { ReactNode } from "react";
import { Check } from "lucide-react";

export const planButton =
  "flex h-11 w-full items-center justify-center rounded-xl text-sm font-semibold outline-none transition-opacity hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50";

/** One price column, shared by the billing and public pricing pages. */
export function PlanCard({
  name,
  price,
  note,
  features,
  best = false,
  children,
}: {
  name: string;
  price: string;
  note: string;
  features: string[];
  best?: boolean;
  /** The button. */
  children: ReactNode;
}) {
  return (
    <div className={`relative flex flex-col rounded-2xl border bg-card p-5 sm:p-6 ${best ? "border-primary ring-1 ring-primary" : ""}`}>
      {best && (
        <span className="absolute -top-3 right-5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
          Best value
        </span>
      )}
      <h2 className="font-heading text-base font-semibold">{name}</h2>
      <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
        <span className="font-heading text-4xl font-bold tabular-nums">{price}</span>
        <span className="text-sm text-muted-foreground">{note}</span>
      </p>
      <ul className="mt-5 mb-6 space-y-2.5 text-sm">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2.5">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden /> {f}
          </li>
        ))}
      </ul>
      <div className="mt-auto">{children}</div>
    </div>
  );
}
