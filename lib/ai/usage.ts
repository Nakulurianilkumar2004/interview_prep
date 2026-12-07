import { db } from "@/lib/db";
import { aiUsage } from "@/lib/db/schema";

export async function recordAiUsage(entry: {
  userId: string;
  feature: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  /** USD cost reported by OpenRouter; 0 when the provider didn't report one. */
  reportedCost?: number;
  requestId?: string;
}) {
  await db.insert(aiUsage).values({
    userId: entry.userId,
    feature: entry.feature,
    provider: "openrouter",
    model: entry.model,
    inputTokens: entry.inputTokens,
    outputTokens: entry.outputTokens,
    estimatedCost: entry.reportedCost ?? 0,
    requestId: entry.requestId,
  });
}
