export type BrowserLanguage = "javascript" | "python";

export type BrowserTest = { id: string; input: string };

export type BrowserRunResult = {
  stdout: string;
  error?: string;
  timedOut?: boolean;
  runtimeMs: number;
};

type WorkerReply = {
  id?: number;
  type?: "ready" | "load-error";
  stdout?: string;
  error?: string;
  runtimeMs?: number;
};

const WORKER_URL: Record<BrowserLanguage, string> = {
  javascript: "/workers/javascript-worker.js",
  python: "/workers/python-worker.js",
};

const DEFAULT_TIMEOUT_MS: Record<BrowserLanguage, number> = {
  javascript: 3_000,
  python: 6_000,
};

/**
 * Runs student code in a Web Worker in their own browser. JavaScript gets a
 * fresh worker per test (clean global state, trivially killable). Python
 * reuses one worker because loading the Pyodide runtime is expensive; a timeout
 * kills it and the next run starts a new one.
 */
export class ClientRunner {
  private worker: Worker | null = null;
  private ready: Promise<void> | null = null;
  private nextId = 1;

  constructor(
    private readonly language: BrowserLanguage,
    private readonly onStatus?: (status: "loading" | "ready" | "failed") => void,
  ) {}

  private spawn(): Worker {
    const worker = new Worker(WORKER_URL[this.language]);
    this.worker = worker;
    if (this.language === "python") {
      this.onStatus?.("loading");
      this.ready = new Promise<void>((resolve, reject) => {
        const handler = (e: MessageEvent<WorkerReply>) => {
          if (e.data.type === "ready") {
            worker.removeEventListener("message", handler);
            this.onStatus?.("ready");
            resolve();
          } else if (e.data.type === "load-error") {
            worker.removeEventListener("message", handler);
            this.onStatus?.("failed");
            reject(new Error("Could not load the Python runtime. Check your connection and try again."));
          }
        };
        worker.addEventListener("message", handler);
      });
      // Avoid an unhandled-rejection warning if nobody awaits it.
      this.ready.catch(() => {});
    } else {
      this.ready = Promise.resolve();
    }
    return worker;
  }

  private kill() {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
  }

  /** Start downloading the Python runtime early (call when the language is selected). */
  warm() {
    if (this.language === "python" && !this.worker) this.spawn();
  }

  async runOne(code: string, input: string, timeoutMs = DEFAULT_TIMEOUT_MS[this.language]): Promise<BrowserRunResult> {
    const worker = this.worker ?? this.spawn();
    try {
      await this.ready; // runtime load time never counts against the test timeout
    } catch (err) {
      this.kill();
      return { stdout: "", error: err instanceof Error ? err.message : String(err), runtimeMs: 0 };
    }

    const id = this.nextId++;
    return new Promise<BrowserRunResult>((resolve) => {
      const finish = (result: BrowserRunResult) => {
        clearTimeout(timer);
        worker.removeEventListener("message", onMessage);
        worker.removeEventListener("error", onError);
        // JavaScript workers are single-use; Python's is kept warm.
        if (this.language === "javascript") this.kill();
        resolve(result);
      };
      const onMessage = (e: MessageEvent<WorkerReply>) => {
        if (e.data.id !== id) return;
        finish({
          stdout: e.data.stdout ?? "",
          error: e.data.error,
          runtimeMs: e.data.runtimeMs ?? 0,
        });
      };
      const onError = (e: ErrorEvent) => {
        this.kill();
        finish({ stdout: "", error: e.message || "The code crashed", runtimeMs: 0 });
      };
      const timer = setTimeout(() => {
        this.kill(); // a hung loop can only be stopped by terminating the worker
        finish({ stdout: "", timedOut: true, runtimeMs: timeoutMs });
      }, timeoutMs);

      worker.addEventListener("message", onMessage);
      worker.addEventListener("error", onError);
      worker.postMessage({ id, code, input });
    });
  }

  /** Runs every test sequentially and returns one result per test. */
  async runAll(
    code: string,
    tests: BrowserTest[],
    onProgress?: (done: number, total: number) => void,
  ): Promise<(BrowserRunResult & { testCaseId: string })[]> {
    const results: (BrowserRunResult & { testCaseId: string })[] = [];
    for (const test of tests) {
      results.push({ testCaseId: test.id, ...(await this.runOne(code, test.input)) });
      onProgress?.(results.length, tests.length);
    }
    return results;
  }

  dispose() {
    this.kill();
  }
}
