import { handleInterviewRequest, parseId } from "@/lib/interview/route-helpers";
import { finishInterview } from "@/services/interview.service";

export const maxDuration = 60;

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handleInterviewRequest(async (userId) => ({
    report: await finishInterview(userId, parseId((await params).id)),
  }));
}
