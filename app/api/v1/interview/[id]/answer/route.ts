import { handleInterviewRequest, parseId } from "@/lib/interview/route-helpers";
import { answerQuestion, InterviewError } from "@/services/interview.service";
import { checkInterviewLimit } from "@/lib/ratelimit";
import { answerSchema } from "@/validators/interview";

export const maxDuration = 60;

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handleInterviewRequest(async (userId) => {
    const id = parseId((await params).id);
    const parsed = answerSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) throw new InterviewError(parsed.error.issues[0]?.message ?? "Invalid answer", 400);
    return answerQuestion(userId, id, parsed.data);
  }, checkInterviewLimit);
}
