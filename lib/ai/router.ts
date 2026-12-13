import type { ModelSpec } from "./models";

/** A failed call, reduced to what the router needs to decide what to do next. */
export class AiProviderError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly quotaIds: string[] = [],
    public readonly retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "AiProviderError";
  }
}

/** The model answered, but with something unusable (empty, bad JSON, wrong shape). */
export class AiBadOutputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiBadOutputError";
  }
}

export class AiUnavailableError extends Error {
  constructor(public readonly lastError?: unknown) {
    super("All AI models are busy or out of quota. Please try again later.");
    this.name = "AiUnavailableError";
  }
}

export type CooldownStore = {
  /** Which of these model ids must be skipped right now. */
  active(ids: string[]): Promise<Set<string>>;
  set(id: string, until: Date): Promise<void>;
};

const MAX_BAD_OUTPUTS = 3;
// No new attempt starts after this; with a 20s attempt timeout the worst case is 55s.
const TOTAL_BUDGET_MS = 35_000;

/** Google resets daily quotas at midnight Pacific time. */
export function nextPacificMidnight(now: Date): Date {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const elapsed = get("hour") * 3600 + get("minute") * 60 + get("second");
  return new Date(now.getTime() + (86_400 - elapsed) * 1000);
}

/**
 * How long to skip a model after this error. null means the problem is with
 * our request or key, so trying another model would not help.
 */
export function cooldownUntil(err: AiProviderError, now: Date): Date | null {
  const after = (seconds: number) => new Date(now.getTime() + seconds * 1000);

  if (err.status === 429) {
    if (err.quotaIds.some((id) => id.includes("PerDay"))) return nextPacificMidnight(now);
    return after(err.retryAfterSeconds ?? 60);
  }
  if (err.status === 404) return after(86_400); // retired or closed model
  if (err.status === 0 || err.status >= 500) return after(30); // timeout, overload
  return null;
}

/** Rough token count (about 4 characters each), used to skip small-window models. */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

export async function runWithFallback<T>(opts: {
  chain: ModelSpec[];
  inputTokens: number;
  cooldowns: CooldownStore;
  attempt: (model: ModelSpec) => Promise<T>;
  budgetMs?: number;
  now?: () => Date;
}): Promise<T> {
  const now = opts.now ?? (() => new Date());
  const started = now().getTime();
  const skipped = await opts.cooldowns.active(opts.chain.map((m) => m.id));

  let badOutputs = 0;
  let lastError: unknown;

  for (const model of opts.chain) {
    // A single request bigger than the per-minute allowance can never succeed.
    if (skipped.has(model.id) || opts.inputTokens > model.tpm * 0.8) continue;
    if (now().getTime() - started > (opts.budgetMs ?? TOTAL_BUDGET_MS)) break;

    try {
      return await opts.attempt(model);
    } catch (err) {
      lastError = err;
      if (err instanceof AiBadOutputError) {
        if (++badOutputs >= MAX_BAD_OUTPUTS) break;
        continue;
      }
      if (!(err instanceof AiProviderError)) throw err;

      const until = cooldownUntil(err, now());
      if (!until) throw err;
      console.warn(`AI model ${model.id} failed (${err.status}), skipping until ${until.toISOString()}`);
      await opts.cooldowns.set(model.id, until);
    }
  }

  throw new AiUnavailableError(lastError);
}
