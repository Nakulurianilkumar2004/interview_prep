// Runs one student JavaScript solution against one test input, inside a Web
// Worker in the student's own browser (no DOM access, killable on timeout).
// Programs read stdin with require("fs").readFileSync(0, "utf8") and print
// with console.log — same convention the problem starter code uses.
self.onmessage = (event) => {
  const { id, code, input } = event.data;
  let stdout = "";
  const started = performance.now();

  const format = (args) =>
    args
      .map((a) => {
        if (typeof a === "string") return a;
        if (a !== null && typeof a === "object") {
          try {
            return JSON.stringify(a);
          } catch (e) {
            return String(a);
          }
        }
        return String(a);
      })
      .join(" ");

  const consoleShim = {
    log: (...args) => { stdout += format(args) + "\n"; },
    info: (...args) => { stdout += format(args) + "\n"; },
    error: () => {},
    warn: () => {},
  };

  const fs = { readFileSync: () => input };
  const requireShim = (name) => {
    if (name === "fs") return fs;
    throw new Error("Module '" + name + "' is not available. Read input with require('fs').readFileSync(0, 'utf8').");
  };
  const processShim = {
    argv: [],
    env: {},
    stdout: { write: (s) => { stdout += String(s); return true; } },
  };

  try {
    new Function("require", "console", "process", code)(requireShim, consoleShim, processShim);
    self.postMessage({ id, stdout, runtimeMs: performance.now() - started });
  } catch (e) {
    const message = e && e.message ? e.name + ": " + e.message : String(e);
    self.postMessage({ id, stdout, error: message, runtimeMs: performance.now() - started });
  }
};
