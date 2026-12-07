// Shared by the browser and the server — no Node-only imports here.
//
// DSA practice supports exactly two languages, and both run in the student's
// own browser (Web Workers), so they cost nothing and never execute untrusted
// code on our servers. The server only grades the output they report.
export type LanguageId = "javascript" | "python";

export type LanguageInfo = {
  id: LanguageId;
  label: string;
  monaco: string;
  /** Runtime note shown next to the language picker. */
  runtime: string;
  starter: string;
};

export const LANGUAGES: Record<LanguageId, LanguageInfo> = {
  javascript: {
    id: "javascript",
    label: "JavaScript",
    monaco: "javascript",
    runtime: "Runs in your browser",
    starter: `// Read stdin, compute the answer, print it with console.log
const input = require("fs").readFileSync(0, "utf8").split("\\n");

`,
  },
  python: {
    id: "python",
    label: "Python",
    monaco: "python",
    runtime: "Runs in your browser (Pyodide)",
    starter: `# Read stdin with input(), print the answer with print()

`,
  },
};

export const LANGUAGE_IDS = ["javascript", "python"] as const satisfies readonly LanguageId[];
