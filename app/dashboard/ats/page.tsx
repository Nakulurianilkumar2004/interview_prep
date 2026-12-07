import { auth } from "@/lib/auth";
import { getEntitlements } from "@/lib/billing/entitlements";
import { listScanHistory } from "@/services/ats.service";
import { getJobPosting } from "@/services/jobs.service";
import { AtsWorkspace } from "@/components/ats/ats-workspace";

export const metadata = { title: "ATS Resume Analyzer" };

export default async function AtsPage({ searchParams }: PageProps<"/dashboard/ats">) {
  const session = await auth();
  const userId = session!.user!.id;

  const params = await searchParams;
  const jdPostingId = typeof params.jd === "string" ? params.jd : null;

  const [entitlements, history, posting] = await Promise.all([
    getEntitlements(userId),
    listScanHistory(userId),
    jdPostingId ? getJobPosting(jdPostingId) : Promise.resolve(null),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">ATS Resume Analyzer</h1>
        <p className="text-sm text-muted-foreground">
          See how an applicant-tracking system reads your resume. The quick check is free and instant; the AI deep
          report scores you against a specific job and rewrites three bullets — without ever inventing numbers.
        </p>
      </div>
      <AtsWorkspace
        entitlements={{
          isPro: entitlements.isPro,
          scanCreditsRemaining: entitlements.scanCreditsRemaining,
          welcomeScanAvailable: entitlements.welcomeScanAvailable,
          proDaysLeft: entitlements.proDaysLeft,
        }}
        initialHistory={history.map((h) => ({
          ...h,
          createdAt: h.createdAt.toISOString(),
        }))}
        initialJd={posting?.description ?? ""}
        initialJdLabel={posting ? `${posting.title}${posting.company ? ` — ${posting.company}` : ""}` : null}
      />
    </div>
  );
}
