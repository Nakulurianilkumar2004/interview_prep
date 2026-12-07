import { auth } from "@/lib/auth";
import { isPro } from "@/lib/billing/entitlements";
import { getResumeDocument } from "@/services/builder.service";
import { BuilderWorkspace } from "@/components/builder/builder-workspace";

export const metadata = { title: "Resume Builder" };

export default async function BuilderPage() {
  const session = await auth();
  const userId = session!.user!.id;
  const [doc, pro] = await Promise.all([getResumeDocument(userId), isPro(userId)]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">ATS Resume Builder</h1>
        <p className="text-sm text-muted-foreground">
          Pick a LaTeX-style template, tailor it to the role you are interviewing for, and watch your ATS
          score climb past 70. Single-column PDFs with real, selectable text — generated in your browser.
        </p>
      </div>
      <BuilderWorkspace
        initialData={doc.data}
        initialTemplateId={doc.templateId}
        initialDesign={doc.design}
        isPro={pro}
        prefilled={doc.prefilled}
        lockedTemplate={doc.lockedTemplate}
      />
    </div>
  );
}
