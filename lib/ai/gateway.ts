import type { ZodType } from "zod";
import { chatComplete } from "./providers/gemini";
import { assertWithinAiAbuseGuard } from "./limits";
import { recordAiUsage } from "./usage";
import { CHAINS, type AiTask } from "./models";
import { AiBadOutputError, estimateTokens, runWithFallback } from "./router";
import { dbCooldowns } from "./cooldowns";

type BaseOpts = {
  userId: string;
  feature: string;
  systemPrompt: string;
  userPrompt: string;
  /** Picks the model order from lib/ai/models.ts. */
  task: AiTask;
  /** Shorter overall limit for calls the user is actively waiting on. */
  budgetMs?: number;
};

/**
 * Single entry point for all AI calls. Feature code must never import
 * lib/ai/providers directly — this is what enforces the per-user abuse ceiling
 * before the call, switches models when one is unavailable, and logs every
 * answered call to ai_usage. Monetized limits (scan credits) live in
 * lib/billing/credits.ts and are checked by the feature layer, not here.
 */
async function generate<T>(
  opts: BaseOpts,
  jsonMode: boolean,
  parse: (content: string) => T,
): Promise<{ data: T; model: string }> {
  await assertWithinAiAbuseGuard(opts.userId);

  return runWithFallback({
    chain: CHAINS[opts.task],
    inputTokens: estimateTokens(opts.systemPrompt + opts.userPrompt),
    cooldowns: dbCooldowns,
    budgetMs: opts.budgetMs,
    attempt: async (model) => {
      const result = await chatComplete({
        model: model.id,
        systemPrompt: opts.systemPrompt,
        userPrompt: opts.userPrompt,
        jsonMode,
        timeoutMs: opts.budgetMs,
      });
      await recordAiUsage({
        userId: opts.userId,
        feature: opts.feature,
        model: result.model,
        inputTokens: result.inputTokens,
        outputTokens: result.outputTokens,
      });
      return { data: parse(result.content), model: result.model };
    },
  });
}

export function generateText(opts: BaseOpts) {
  return generate(opts, false, (content) => content);
}

export function generateJson<T>(opts: BaseOpts & { schema: ZodType<T> }) {
  return generate(opts, true, (content) => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(content);
    } catch {
      throw new AiBadOutputError("AI response was not valid JSON");
    }
    const validated = opts.schema.safeParse(parsed);
    if (!validated.success) {
      throw new AiBadOutputError("AI response did not match the expected schema");
    }
    return validated.data;
  });
}
