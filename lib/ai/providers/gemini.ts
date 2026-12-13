import { AiBadOutputError, AiProviderError } from "../router";

const BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const TIMEOUT_MS = 20_000;
// Includes the model's hidden "thinking" tokens, so it is deliberately roomy.
const MAX_OUTPUT_TOKENS = 8192;

export type ChatCompletionResult = {
  content: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
};

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
  error?: {
    message?: string;
    details?: { violations?: { quotaId?: string }[]; retryDelay?: string }[];
  };
};

export async function chatComplete(opts: {
  model: string;
  systemPrompt: string;
  userPrompt: string;
  jsonMode?: boolean;
  timeoutMs?: number;
}): Promise<ChatCompletionResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set — add a key from aistudio.google.com to .env.local");
  }

  let res: Response;
  let body: GeminiResponse;
  try {
    res = await fetch(`${BASE_URL}/models/${opts.model}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": apiKey, "content-type": "application/json" },
      signal: AbortSignal.timeout(opts.timeoutMs ?? TIMEOUT_MS),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: opts.systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: opts.userPrompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: MAX_OUTPUT_TOKENS,
          responseMimeType: opts.jsonMode ? "application/json" : "text/plain",
        },
      }),
    });
    body = (await res.json()) as GeminiResponse;
  } catch (err) {
    throw new AiProviderError(`Request failed: ${(err as Error).message}`, 0);
  }

  if (!res.ok) {
    const details = body.error?.details ?? [];
    const retryDelay = details.find((d) => d.retryDelay)?.retryDelay;
    throw new AiProviderError(
      body.error?.message ?? `HTTP ${res.status}`,
      res.status,
      details.flatMap((d) => d.violations ?? []).map((v) => v.quotaId ?? ""),
      retryDelay ? Math.ceil(parseFloat(retryDelay)) : undefined,
    );
  }

  const content = (body.candidates?.[0]?.content?.parts ?? [])
    .filter((p) => !p.thought)
    .map((p) => p.text ?? "")
    .join("");
  if (!content) throw new AiBadOutputError("AI returned an empty answer");

  const usage = body.usageMetadata;
  return {
    content,
    model: opts.model,
    inputTokens: usage?.promptTokenCount ?? 0,
    outputTokens: (usage?.candidatesTokenCount ?? 0) + (usage?.thoughtsTokenCount ?? 0),
  };
}
