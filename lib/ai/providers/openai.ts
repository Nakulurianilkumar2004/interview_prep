import OpenAI from "openai";

let client: OpenAI | null = null;

// OpenRouter speaks the OpenAI chat-completions protocol, so the official
// SDK is pointed at it with a baseURL override.
function getClient(): OpenAI {
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is not set — add a key from openrouter.ai to .env.local");
  }
  if (!client) {
    client = new OpenAI({
      apiKey: process.env.OPENROUTER_API_KEY,
      // Overridable so tests (or a proxy) can stand in for OpenRouter.
      baseURL: process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1",
    });
  }
  return client;
}

// Welcome (free-tier) scans use a free OpenRouter model; Pro pass scans use
// a paid one. Both resolve here so feature code only picks a tier.
export const FREE_MODEL =
  process.env.OPENROUTER_MODEL_FREE || "meta-llama/llama-3.3-70b-instruct:free";
export const PRO_MODEL = process.env.OPENROUTER_MODEL_PRO || "openai/gpt-4o-mini";

export type ChatCompletionResult = {
  content: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  /** USD cost as reported by OpenRouter, when available. */
  reportedCost?: number;
};

export async function chatComplete(opts: {
  systemPrompt: string;
  userPrompt: string;
  jsonMode?: boolean;
  model?: string;
}): Promise<ChatCompletionResult> {
  const openrouter = getClient();
  const model = opts.model ?? PRO_MODEL;

  const completion = await openrouter.chat.completions.create(
    {
      model,
      messages: [
        { role: "system", content: opts.systemPrompt },
        { role: "user", content: opts.userPrompt },
      ],
      response_format: opts.jsonMode ? { type: "json_object" } : undefined,
      temperature: 0.4,
    },
    // Asks OpenRouter to include the actual cost in the usage block.
    { body: { usage: { include: true } } },
  );

  const choice = completion.choices[0];
  const usage = completion.usage as
    | (NonNullable<typeof completion.usage> & { cost?: number })
    | undefined;

  return {
    content: choice?.message?.content ?? "",
    model: completion.model,
    inputTokens: usage?.prompt_tokens ?? 0,
    outputTokens: usage?.completion_tokens ?? 0,
    reportedCost: usage?.cost,
  };
}
