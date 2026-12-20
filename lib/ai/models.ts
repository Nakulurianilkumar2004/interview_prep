// Every AI model the app may call. To add, drop or reorder a model, edit this
// file only. Limits are the free-tier numbers from the AI Studio "Rate limit"
// page on 2026-12-13; Google changes them without notice, and the router reacts
// to the real 429s, so these are for planning rather than enforcement.
// Gemini 3.7 and 2.5 Flash were added on 2026-12-20; their limits are assumed
// to match the other Flash models and have not been checked in AI Studio.

export type ModelSpec = {
  id: string;
  rpm: number;
  tpm: number;
  rpd: number;
};

export const MODELS = {
  flash38: { id: "gemini-3.8-flash", rpm: 5, tpm: 250_000, rpd: 20 },
  flash37: { id: "gemini-3.7-flash", rpm: 5, tpm: 250_000, rpd: 20 },
  flash36: { id: "gemini-3.6-flash", rpm: 5, tpm: 250_000, rpd: 20 },
  hydrogen4: { id: "gemini-4-hydrogen", rpm: 5, tpm: 250_000, rpd: 20 },
  flash3: { id: "gemini-3-flash-preview", rpm: 5, tpm: 250_000, rpd: 20 },
  flash25: { id: "gemini-2.5-flash", rpm: 5, tpm: 250_000, rpd: 20 },
  lite35: { id: "gemini-3.5-flash-lite", rpm: 15, tpm: 250_000, rpd: 500 },
  lite31: { id: "gemini-3.1-flash-lite", rpm: 15, tpm: 250_000, rpd: 500 },
  gemma26: { id: "gemma-4-26b-a4b-it", rpm: 30, tpm: 16_000, rpd: 14_400 },
  gemma31: { id: "gemma-4-31b-it", rpm: 30, tpm: 16_000, rpd: 14_400 },
} satisfies Record<string, ModelSpec>;

const { flash38, flash37, flash36, hydrogen4, flash3, flash25, lite35, lite31, gemma26, gemma31 } = MODELS;

/**
 * The order models are tried in, per kind of work.
 * - fast: short, frequent calls (interview follow-ups). High daily limits first.
 * - quality: long, one-off calls (ATS deep report, interview report). Lite
 *   still leads: in testing the bigger Flash models often hung past the time
 *   limit, so they back it up instead.
 *
 * 3.1 Flash-Lite leads both: it costs less per token than 3.5 once the key is
 * on the paid tier, and gave comparable results on the same prompts.
 */
export const CHAINS = {
  fast: [lite31, lite35, flash25, flash3, gemma26, gemma31, hydrogen4, flash37, flash38, flash36],
  quality: [lite31, lite35, flash25, flash3, flash37, hydrogen4, flash38, gemma26, gemma31, flash36],
} satisfies Record<string, ModelSpec[]>;

export type AiTask = keyof typeof CHAINS;
