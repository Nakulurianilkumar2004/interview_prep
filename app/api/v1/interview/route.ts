import { handleInterviewRequest } from "@/lib/interview/route-helpers";
import { InterviewError, startInterview } from "@/services/interview.service";
import { startInterviewSchema } from "@/validators/interview";

export const maxDuration = 60;

export async function POST(request: Request) {
  return handleInterviewRequest(async (userId, user) => {
    const parsed = startInterviewSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) throw new InterviewError(parsed.error.issues[0]?.message ?? "Pick a role, round and difficulty.", 400);
    return startInterview(userId, parsed.data, user?.name);
  });
}
