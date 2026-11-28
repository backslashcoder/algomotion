/**
 * Running learner code safely in the browser
 * ------------------------------------------
 * Code never runs on the page. It runs inside a dedicated Web Worker (no DOM, no cookies, no
 * localStorage) that we terminate if it exceeds a time limit, so an infinite loop cannot freeze the
 * tab. Network-style globals are removed before the code runs (best effort: this is isolation for
 * convenience and safety of the page, not a security boundary against a determined attacker, and it
 * only ever runs code the person typed themselves).
 *
 * SANDBOX_CORE is a plain string so the exact same logic runs in the worker AND in Node/Vitest.
 */

export const SANDBOX_CORE = `
function executeCases(code, cases, now) {
  var logs = [];
  function fmt(v) {
    if (typeof v === "string") return v;
    try { var s = JSON.stringify(v); return s === undefined ? String(v) : s; } catch (e) { return String(v); }
  }
  function record() { if (logs.length < 200) logs.push(Array.prototype.map.call(arguments, fmt).join(" ")); }
  var consoleStub = { log: record, info: record, warn: record, error: record, debug: record };
  function safe(v) { try { return structuredClone(v); } catch (e) { return String(v); } }
  function message(e) { return e && e.message ? String(e.message) : String(e); }

  var solve;
  try {
    solve = new Function("console", code + "\\nreturn typeof solve === 'function' ? solve : undefined;")(consoleStub);
  } catch (e) {
    return { compileError: message(e) };
  }
  if (typeof solve !== "function") return { compileError: "Define a function named solve." };

  var results = [];
  for (var i = 0; i < cases.length; i++) {
    logs.length = 0;
    var t0 = now();
    try {
      var value = solve.apply(null, structuredClone(cases[i].args));
      results.push({ ok: true, value: safe(value), ms: now() - t0, logs: logs.slice() });
    } catch (e) {
      results.push({ ok: false, error: message(e), ms: now() - t0, logs: logs.slice() });
    }
  }
  return { results: results };
}
`;

const WORKER_SOURCE = `${SANDBOX_CORE}
self.onmessage = function (event) {
  ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "caches", "BroadcastChannel", "Worker", "SharedWorker"].forEach(function (name) {
    try { Object.defineProperty(self, name, { value: undefined, configurable: false, writable: false }); } catch (e) { try { self[name] = undefined; } catch (e2) {} }
  });
  var out = executeCases(event.data.code, event.data.cases, function () { return performance.now(); });
  try { self.postMessage(out); } catch (e) { self.postMessage({ compileError: "The result could not be sent back: " + e.message }); }
};
`;

/** Evaluate SANDBOX_CORE directly (used by tests and as a no-Worker fallback in tests only). */
export function loadCore() {
  return new Function(`${SANDBOX_CORE}\nreturn executeCases;`)();
}

const defaultCreateUrl = () => URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
const defaultRevoke = (url) => URL.revokeObjectURL(url);

/**
 * Run `cases` ([{ args }]) against `code` (which must define `solve`).
 * Resolves to one of:
 *   { status: "ok", results: [{ ok, value | error, ms, logs }] }
 *   { status: "compile-error", message }
 *   { status: "timeout", timeoutMs }
 *   { status: "error", message }          (worker crashed)
 *   { status: "unsupported", message }    (no Worker available)
 * Never rejects.
 */
export function runInSandbox(
  { code, cases },
  { WorkerClass = globalThis.Worker, timeoutMs = 3000, createUrl = defaultCreateUrl, revokeUrl = defaultRevoke } = {},
) {
  return new Promise((resolve) => {
    if (!WorkerClass) {
      resolve({ status: "unsupported", message: "This browser can't run code in a Web Worker." });
      return;
    }
    let worker;
    let url;
    let timer;
    let finished = false;
    const finish = (value) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      try {
        worker?.terminate();
      } catch {
        // already gone
      }
      if (url) revokeUrl(url);
      resolve(value);
    };
    try {
      url = createUrl();
      worker = new WorkerClass(url);
      timer = setTimeout(() => finish({ status: "timeout", timeoutMs }), timeoutMs);
      worker.onmessage = (event) => {
        const data = event.data ?? {};
        finish(
          data.compileError !== undefined
            ? { status: "compile-error", message: data.compileError }
            : { status: "ok", results: data.results },
        );
      };
      worker.onerror = (event) => {
        event?.preventDefault?.();
        finish({ status: "error", message: event?.message || "The code crashed the sandbox." });
      };
      worker.postMessage({ code, cases });
    } catch (error) {
      finish({ status: "error", message: error?.message || "Could not start the sandbox." });
    }
  });
}
