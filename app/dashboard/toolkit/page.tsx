import { auth } from "@/lib/auth";
import { isPro } from "@/lib/billing/entitlements";
import {
  COMPANY_TEMPLATES,
  CORE_TEMPLATES,
  FREE_STAR_QUESTION_COUNT,
  STAR_QUESTIONS,
  STAR_SCAFFOLD,
} from "@/lib/toolkit/templates";
import { ToolkitTabs } from "@/components/toolkit/toolkit-tabs";

export const metadata = { title: "Career Toolkit" };

export default async function ToolkitPage() {
  const session = await auth();
  const pro = await isPro(session!.user!.id);

  // Pro-only content is never sent to free users — it's omitted here on the
  // server, not just hidden by the client.
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Career toolkit</h1>
        <p className="text-sm text-muted-foreground">
          Fill-in-the-blank outreach templates, HR answer scripts, and a CGPA eligibility checker.
        </p>
      </div>
      <ToolkitTabs
        isPro={pro}
        templates={pro ? [...CORE_TEMPLATES, ...COMPANY_TEMPLATES] : CORE_TEMPLATES}
        lockedTemplateCount={pro ? 0 : COMPANY_TEMPLATES.length}
        starQuestions={pro ? STAR_QUESTIONS : STAR_QUESTIONS.slice(0, FREE_STAR_QUESTION_COUNT)}
        lockedStarCount={pro ? 0 : STAR_QUESTIONS.length - FREE_STAR_QUESTION_COUNT}
        scaffolds={STAR_SCAFFOLD}
      />
    </div>
  );
}
