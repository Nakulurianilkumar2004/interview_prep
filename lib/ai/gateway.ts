import type { ZodType } from "zod";
import { chatComplete } from "./providers/openai";
import { assertWithinAiAbuseGuard } from "./limits";
import { recordAiUsage } from "./usage";

export class AiGatewayError extends Error {}

type BaseOpts = {
  userId: string;
  feature: string;
  systemPrompt: string;
  userPrompt: string;
  model?: string;
};

/**
 * Single entry point for all OpenRouter calls. Feature code must never
 * import lib/ai/providers/openai directly — this is what enforces the
 * per-user abuse ceiling before the call and logs every call to ai_usage
 * after it. Monetized limits (scan credits) live in lib/billing/credits.ts
 * and are checked by the feature layer, not here.
 */
export async function generateText(opts: BaseOpts): Promise<string> {
  await assertWithinAiAbuseGuard(opts.userId);

  const result = await chatComplete({
    systemPrompt: opts.systemPrompt,
    userPrompt: opts.userPrompt,
    model: opts.model,
  });

  await recordAiUsage({
    userId: opts.userId,
    feature: opts.feature,
    model: result.model,
    inputTokens: result.inputTokens,
    outputTokens: result.outputTokens,
    reportedCost: result.reportedCost,
  });

  return result.content;
}

export async function generateJson<T>(opts: BaseOpts & { schema: ZodType<T> }): Promise<T> {
  await assertWithinAiAbuseGuard(opts.userId);

  const result = await chatComplete({
    systemPrompt: opts.systemPrompt,
    userPrompt: opts.userPrompt,
    jsonMode: true,
    model: opts.model,
  });

  await recordAiUsage({
    userId: opts.userId,
    feature: opts.feature,
    model: result.model,
    inputTokens: result.inputTokens,
    outputTokens: result.outputTokens,
    reportedCost: result.reportedCost,
  });

  let parsed: unknown;
  try {
    parsed = JSON.parse(result.content);
  } catch {
    throw new AiGatewayError("AI response was not valid JSON");
  }

  const validated = opts.schema.safeParse(parsed);
  if (!validated.success) {
    throw new AiGatewayError("AI response did not match the expected schema");
  }

  return validated.data;
}
