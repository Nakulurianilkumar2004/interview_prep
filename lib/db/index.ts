import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.");
}

const rawSql = neon(process.env.DATABASE_URL);

// Neon's HTTP driver makes a fresh fetch for every query, and that fetch
// intermittently fails with a transient network error ("TypeError: fetch
// failed", connect-timeout/socket errors) — a plain retry of the exact same
// query almost always succeeds. Wrapping the query function here means every
// db.select/insert/update/delete call in every service gets this protection
// automatically, instead of relying on each call site remembering to wrap
// itself (which is what was happening before: only one-off seed scripts had
// their own local retry helper, so live request handlers had none).
function isTransientDbError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const cause = (err as { cause?: unknown }).cause;
  const message = `${err.message} ${cause instanceof Error ? cause.message : ""}`;
  return /fetch failed|connecttimeout|socketerror|econnreset|etimedout|network|timeout/i.test(message);
}

async function withDbRetry<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt === attempts || !isTransientDbError(err)) throw err;
      await new Promise((resolve) => setTimeout(resolve, 300 * attempt));
    }
  }
  throw new Error("unreachable");
}

const sql = new Proxy(rawSql, {
  get(target, prop, receiver) {
    if (prop === "query") {
      const originalQuery = target.query.bind(target);
      return (...args: Parameters<typeof target.query>) => withDbRetry(() => originalQuery(...args));
    }
    return Reflect.get(target, prop, receiver);
  },
  apply(target, thisArg, args) {
    return withDbRetry(() => Reflect.apply(target, thisArg, args));
  },
}) as typeof rawSql;

export const db = drizzle(sql, { schema });
