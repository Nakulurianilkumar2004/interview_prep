import { auth } from "@/lib/auth";
import { getEntitlements } from "@/lib/billing/entitlements";
import { listScanHistory } from "@/services/ats.service";
import { AtsWorkspace } from "@/components/ats/ats-workspace";
import { PageHeader } from "@/components/dashboard/page-header";

export const metadata = { title: "ATS Resume Analyzer" };

export default async function AtsPage() {
  const session = await auth();
  const userId = session!.user!.id;

  const [entitlements, history] = await Promise.all([
    getEntitlements(userId),
    listScanHistory(userId),
  ]);

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="Career development" title="ATS Resume Analyzer">
          See how an applicant-tracking system reads your resume. The quick check is free and instant; the AI deep
          report scores you against a specific job and rewrites three bullets — without ever inventing numbers.
      </PageHeader>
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
      />
    </div>
  );
}
