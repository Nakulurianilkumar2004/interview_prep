// Runs student Python in the browser via Pyodide (CPython compiled to
// WebAssembly), inside a Web Worker so a runaway loop can be killed without
// freezing the page. The runtime is downloaded once from the jsDelivr CDN and
// cached by the browser; this worker is reused across test cases.
importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");

let pyodidePromise = null;
function getPyodide() {
  if (!pyodidePromise) {
    pyodidePromise = loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/" });
  }
  return pyodidePromise;
}

// Start loading immediately and tell the page when the runtime is ready, so
// the UI can show "Loading Python..." instead of looking frozen.
getPyodide().then(
  () => self.postMessage({ type: "ready" }),
  (e) => self.postMessage({ type: "load-error", error: String(e) }),
);

const RUNNER = `
import sys, io, traceback
_out = io.StringIO()
_old_streams = (sys.stdout, sys.stdin)
sys.stdout, sys.stdin = _out, io.StringIO(__user_input)
_err = None
try:
    exec(compile(__user_code, "<solution>", "exec"), {"__name__": "__main__"})
except SystemExit:
    pass
except BaseException:
    _err = traceback.format_exc()
finally:
    sys.stdout, sys.stdin = _old_streams
(_out.getvalue(), _err)
`;

self.onmessage = async (event) => {
  const { id, code, input } = event.data;
  const started = performance.now();
  try {
    const py = await getPyodide();
    py.globals.set("__user_code", code);
    py.globals.set("__user_input", input);
    const result = py.runPython(RUNNER);
    const [stdout, err] = result.toJs();
    result.destroy();
    self.postMessage({
      id,
      stdout: stdout || "",
      error: err || undefined,
      runtimeMs: performance.now() - started,
    });
  } catch (e) {
    self.postMessage({ id, stdout: "", error: String(e), runtimeMs: performance.now() - started });
  }
};
