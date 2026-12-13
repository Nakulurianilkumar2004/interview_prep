import { db } from "@/lib/db";
import { aiUsage } from "@/lib/db/schema";

export async function recordAiUsage(entry: {
  userId: string;
  feature: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  requestId?: string;
}) {
  await db.insert(aiUsage).values({
    userId: entry.userId,
    feature: entry.feature,
    provider: "gemini",
    model: entry.model,
    inputTokens: entry.inputTokens,
    outputTokens: entry.outputTokens,
    estimatedCost: 0, // free tier
    requestId: entry.requestId,
  });
}
