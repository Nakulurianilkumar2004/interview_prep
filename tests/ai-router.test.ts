import { test } from "node:test";
import assert from "node:assert/strict";
import {
  AiBadOutputError,
  AiProviderError,
  AiUnavailableError,
  nextPacificMidnight,
  runWithFallback,
  type CooldownStore,
} from "../lib/ai/router";
import type { ModelSpec } from "../lib/ai/models";

const chain: ModelSpec[] = [
  { id: "a", rpm: 5, tpm: 1000, rpd: 20 },
  { id: "b", rpm: 5, tpm: 100_000, rpd: 20 },
  { id: "c", rpm: 5, tpm: 100_000, rpd: 20 },
];
const NOW = new Date("2026-12-13T12:00:00Z");

function memoryStore() {
  const until = new Map<string, Date>();
  const store: CooldownStore = {
    active: async (ids) => new Set(ids.filter((id) => (until.get(id) ?? NOW) > NOW)),
    set: async (id, date) => void until.set(id, date),
  };
  return { store, until };
}

const run = (
  store: CooldownStore,
  attempt: (id: string) => Promise<string>,
  inputTokens = 10,
) => runWithFallback({ chain, inputTokens, cooldowns: store, attempt: (m) => attempt(m.id), now: () => NOW });

test("daily quota skips the model until midnight Pacific", async () => {
  const { store, until } = memoryStore();
  const result = await run(store, async (id) => {
    if (id === "a") throw new AiProviderError("quota", 429, ["RequestsPerDayPerModel-FreeTier"]);
    return id;
  });
  assert.equal(result, "b");
  assert.equal(until.get("a")?.toISOString(), "2026-12-14T08:00:00.000Z");

  // The next request does not touch the exhausted model at all.
  const tried: string[] = [];
  await run(store, async (id) => (tried.push(id), id));
  assert.deepEqual(tried, ["b"]);
});

test("per-minute quota and overload give short skips", async () => {
  const { store, until } = memoryStore();
  await run(store, async (id) => {
    if (id === "a") throw new AiProviderError("minute", 429, ["RequestsPerMinute"], 20);
    if (id === "b") throw new AiProviderError("busy", 503);
    return id;
  });
  assert.equal(until.get("a")!.getTime() - NOW.getTime(), 20_000);
  assert.equal(until.get("b")!.getTime() - NOW.getTime(), 30_000);
});

test("a bad key stops immediately instead of trying every model", async () => {
  const tried: string[] = [];
  await assert.rejects(
    run(memoryStore().store, async (id) => {
      tried.push(id);
      throw new AiProviderError("API key not valid", 400);
    }),
    AiProviderError,
  );
  assert.deepEqual(tried, ["a"]);
});

test("unusable output tries the next model without a skip", async () => {
  const { store, until } = memoryStore();
  const result = await run(store, async (id) => {
    if (id === "a") throw new AiBadOutputError("not JSON");
    return id;
  });
  assert.equal(result, "b");
  assert.equal(until.size, 0);
});

test("oversized prompts skip models with small per-minute windows", async () => {
  assert.equal(await run(memoryStore().store, async (id) => id, 5000), "b");
});

test("reports unavailable when every model fails", async () => {
  await assert.rejects(
    run(memoryStore().store, async () => {
      throw new AiProviderError("busy", 503);
    }),
    AiUnavailableError,
  );
});

test("midnight Pacific follows daylight saving time", () => {
  assert.equal(nextPacificMidnight(new Date("2026-07-01T12:00:00Z")).toISOString(), "2026-07-02T07:00:00.000Z");
});
