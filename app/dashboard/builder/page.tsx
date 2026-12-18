import { auth } from "@/lib/auth";
import { getEntitlements } from "@/lib/billing/entitlements";
import { getResumeDocument } from "@/services/builder.service";
import { BuilderWorkspace } from "@/components/builder/builder-workspace";
import { PageHeader } from "@/components/dashboard/page-header";

export const metadata = { title: "Resume Builder" };

export default async function BuilderPage() {
  const session = await auth();
  const userId = session!.user!.id;
  const [doc, plan] = await Promise.all([getResumeDocument(userId), getEntitlements(userId)]);

  return (
    <div className="space-y-6">
      <PageHeader plain eyebrow="Career development" title="ATS Resume Builder">
          Pick a LaTeX-style template, tailor it to the role you are interviewing for, and watch your ATS
          score climb past 70. Single-column PDFs with real, selectable text — generated in your browser.
      </PageHeader>
      <BuilderWorkspace
        initialData={doc.data}
        initialTemplateId={doc.templateId}
        initialDesign={doc.design}
        isPro={plan.isPro}
        freeTemplateId={plan.freeTemplateId}
        prefilled={doc.prefilled}
      />
    </div>
  );
}
