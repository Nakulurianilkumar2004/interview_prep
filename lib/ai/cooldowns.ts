import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import type { CooldownStore } from "./router";

// Stored in rate_limits (window_start = "skip until") so every server instance
// sees the same skips without another table. lib/ratelimit.ts only deletes rows
// whose window_start is more than a day in the past, so live skips survive.
const keyOf = (id: string) => `ai-cooldown:${id}`;

export const dbCooldowns: CooldownStore = {
  async active(ids) {
    try {
      const result = await db.execute(sql`
        SELECT key FROM rate_limits
        WHERE key LIKE 'ai-cooldown:%' AND window_start > now()
      `);
      const keys = new Set((result.rows as { key: string }[]).map((r) => r.key));
      return new Set(ids.filter((id) => keys.has(keyOf(id))));
    } catch (err) {
      // Worst case we try an exhausted model and get its 429 again.
      console.error("Could not read AI cooldowns:", err);
      return new Set<string>();
    }
  },

  async set(id, until) {
    try {
      await db.execute(sql`
        INSERT INTO rate_limits (key, window_start, count)
        VALUES (${keyOf(id)}, ${until.toISOString()}, 0)
        ON CONFLICT (key) DO UPDATE SET window_start = EXCLUDED.window_start
      `);
    } catch (err) {
      console.error("Could not save AI cooldown:", err);
    }
  },
};
