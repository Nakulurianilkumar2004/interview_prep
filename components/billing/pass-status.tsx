import type { Entitlements } from "@/lib/billing/entitlements";

export function PassStatus({ entitlements }: { entitlements: Entitlements }) {
  const { isPro, proDaysLeft, interviewCreditsRemaining, scanCreditsRemaining, proExpiresAt, welcomeScanAvailable } = entitlements;
  return (
    <section className="flex flex-col gap-5 rounded-2xl bg-[#1e1b4b] p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-7 dark:ring-1 dark:ring-white/10">
      <div>
        <p className="text-xs font-semibold tracking-wider text-indigo-200 uppercase">Your plan</p>
        <p className="mt-2 font-heading text-2xl font-bold">{isPro ? "Pro" : "Free"}</p>
        <p className="mt-1 text-sm text-indigo-100/90">
          {isPro
            ? proExpiresAt && `Active until ${proExpiresAt.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })}`
            : welcomeScanAvailable
              ? "Your free ATS scan is available."
              : "Upgrade to open the full DSA sheet, mock interviews and every test."}
        </p>
      </div>
      {isPro && (
        <dl className="flex gap-8">
          {[
            ["Days left", proDaysLeft],
            ["AI scans left", scanCreditsRemaining],
            ["Interviews left", interviewCreditsRemaining],
          ].map(([label, value]) => (
            <div key={label}>
              <dd className="font-heading text-3xl font-bold tabular-nums">{value}</dd>
              <dt className="text-xs text-indigo-200">{label}</dt>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
