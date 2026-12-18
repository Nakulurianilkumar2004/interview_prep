import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { auth } from "@/lib/auth";
import { PageHeader } from "@/components/dashboard/page-header";
import { mixTotal } from "@/lib/aptitude/config";
import { COMPANY_IDS, COMPANY_PACKS, MOCKS_PER_COMPANY } from "@/lib/prep/companies";
import { getProgress } from "@/services/aptitude.service";

export const metadata = { title: "Company Prep" };

export default async function CompaniesPage() {
  const session = await auth();
  const { best } = await getProgress(session!.user!.id);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Career development" title="Company Prep">
        {COMPANY_IDS.length} companies. Each has its hiring rounds, {MOCKS_PER_COMPANY} mock tests, coding problems, interview questions and a
        resume-based mock interview.
      </PageHeader>
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
        {COMPANY_IDS.map((id) => {
          const pack = COMPANY_PACKS[id];
          const taken = Object.keys(best).filter((k) => k.startsWith(`${id}-`)).length;
          return (
            <Link
              key={id}
              href={`/dashboard/companies/${id}`}
              className="flex flex-col rounded-2xl border bg-card p-5 outline-none transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <h2 className="font-heading text-xl font-semibold">{pack.name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pack.summary}</p>
              <p className="mt-3 text-xs font-medium text-muted-foreground">
                {pack.rounds.length} rounds · {mixTotal(pack.mix)}-question mocks · {pack.practice.length} problems
              </p>
              <p className="mt-1 text-xs font-medium">
                {taken === 0 ? "No mock taken yet" : `${taken} of ${MOCKS_PER_COMPANY} mocks taken`}
              </p>
              <span className="mt-auto flex items-center gap-1.5 pt-4 text-sm font-semibold text-primary">
                Open pack <ArrowRight className="size-4" aria-hidden />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
