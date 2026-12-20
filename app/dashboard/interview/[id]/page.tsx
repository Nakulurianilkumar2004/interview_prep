import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getInterview } from "@/services/interview.service";
import { PageHeader } from "@/components/dashboard/page-header";
import { InterviewSteps } from "@/components/interview/steps";
import { InterviewRoom } from "@/components/interview/interview-room";
import { InterviewReportView } from "@/components/interview/report-view";
import { INTERVIEW_ROLES, INTERVIEW_TYPES, type InterviewRole, type InterviewType } from "@/lib/interview/config";
import type { InterviewReport } from "@/lib/ai/schemas/interview";

export const metadata = { title: "Mock Interview" };

export default async function InterviewSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();

  const session = await auth();
  const interview = await getInterview(session!.user!.id, id);
  if (!interview) notFound();

  return (
    <div className="space-y-6">
      <PageHeader plain eyebrow="Mock interview" title={INTERVIEW_ROLES[interview.role as InterviewRole]} aside={<InterviewSteps current={interview.report ? 3 : 2} />}>
        {INTERVIEW_TYPES[interview.type as InterviewType]} ·{" "}
        <Link href="/dashboard/interview" className="font-semibold text-primary hover:underline">
          All interviews
        </Link>
      </PageHeader>
      {interview.report ? (
        <InterviewReportView report={interview.report as unknown as InterviewReport} turns={interview.turns} />
      ) : (
        <InterviewRoom id={interview.id} turns={interview.turns} answered={interview.answered} />
      )}
    </div>
  );
}
