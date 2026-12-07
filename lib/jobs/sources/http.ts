const REQUEST_TIMEOUT_MS = 15_000;

// Bounded fetch with one retry on timeout/5xx — the same recovery pattern the
// old Adzuna client used, shared by every source. Sync runs in a cron, so a
// failed source is skipped, never fatal to the whole run.
export async function fetchJsonWithRetry<T>(url: string, init?: RequestInit): Promise<T> {
  async function attempt(): Promise<Response> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      return await fetch(url, { ...init, signal: controller.signal });
    } finally {
      clearTimeout(timeout);
    }
  }

  let res: Response;
  try {
    res = await attempt();
    if (res.status >= 500) throw new Error(`transient upstream status ${res.status}`);
  } catch {
    res = await attempt();
  }

  if (!res.ok) throw new Error(`Request to ${new URL(url).hostname} failed with ${res.status}`);
  return (await res.json()) as T;
}
