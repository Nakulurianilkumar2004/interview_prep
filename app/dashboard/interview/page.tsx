import Link from "next/link";
import { Mic } from "lucide-react";
import { auth } from "@/lib/auth";
import { hasSavedResume, listInterviews } from "@/services/interview.service";
import { getEntitlements } from "@/lib/billing/entitlements";
import { PRO_PASS, PRO_PRICE } from "@/lib/billing/limits";
import { SetupForm } from "@/components/interview/setup-form";
import { InterviewSteps } from "@/components/interview/steps";
import { TONES } from "@/lib/dashboard/tones";
import { isCompanyId } from "@/lib/prep/companies";
import { DIFFICULTIES, INTERVIEW_ROLES, INTERVIEW_TYPES } from "@/lib/interview/config";

export const metadata = { title: "Mock Interview" };

export default async function InterviewPage({ searchParams }: PageProps<"/dashboard/interview">) {
  const { company } = await searchParams;
  const session = await auth();
  const userId = session!.user!.id;
  const [history, savedResume, plan] = await Promise.all([
    listInterviews(userId, 5),
    hasSavedResume(userId),
    getEntitlements(userId),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight">Mock Interview</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Questions from your own resume, answered aloud or typed, with scored feedback. Pro ({PRO_PRICE}) includes{" "}
            {PRO_PASS.interviewCredits} interviews a month.
          </p>
        </div>
        <InterviewSteps current={1} />
      </div>

      <SetupForm
        key={isCompanyId(company) ? company : "general"}
        company={isCompanyId(company) ? company : undefined}
        hasSavedResume={savedResume}
        isPro={plan.isPro}
        left={plan.interviewCreditsRemaining}
      >
        {history.length > 0 && (
          <section className="rounded-2xl border bg-card p-4 sm:p-5">
            <h2 className="font-heading text-base font-semibold">Recent interviews</h2>
            <ul className="mt-3 space-y-2">
              {history.map((h) => (
                <li key={h.id} className="flex items-center gap-3 rounded-xl bg-background p-3">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${TONES.violet.tile}`}>
                    <Mic className={`size-4 ${TONES.violet.icon}`} aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-snug font-semibold">
                      {INTERVIEW_ROLES[h.role]} · {INTERVIEW_TYPES[h.type].replace(" round", "")} · {DIFFICULTIES[h.difficulty]}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {h.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" })} ·{" "}
                      {h.score === null ? `${h.answered} of ${h.total} answered` : `Scored ${h.score}/100`}
                    </p>
                  </div>
                  <Link
                    href={`/dashboard/interview/${h.id}`}
                    className="shrink-0 rounded-lg border border-primary/30 bg-card px-3 py-2 text-sm font-semibold text-primary outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {h.score === null ? "Continue" : "View"}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </SetupForm>
    </div>
  );
}
