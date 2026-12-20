import type { ReactNode } from "react";
import { LAST_UPDATED } from "@/lib/site";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="rounded-2xl bg-linear-to-br from-[#2b1d72] via-[#4a2fb8] to-[#3b2699] p-6 text-white sm:p-8 dark:ring-1 dark:ring-white/10">
        <h1 className="font-heading text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-violet-200">Last updated: {LAST_UPDATED}</p>
      </div>
      <div className="mt-4 space-y-7 rounded-2xl border bg-card p-5 text-sm leading-relaxed break-words sm:p-8 [&_h2]:mb-2 [&_h2]:font-heading [&_h2]:text-lg [&_h2]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1">
        {children}
      </div>
    </main>
  );
}
