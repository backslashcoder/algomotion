import { describe, it, expect, vi, afterEach } from "vitest";
import { SANDBOX_CORE, loadCore, runInSandbox } from "@/lib/sandbox";
import { answersMatch, canonicalAnswer, describeValue } from "@/lib/answers";
import { QUESTIONS } from "@/data/interview";

const execute = loadCore();
const now = () => performance.now();
const run = (code, cases) => execute(code, cases, now);

describe("sandbox core", () => {
  it("runs solve for every case and reports values, timing and no errors", () => {
    const out = run("function solve(a, b) { return a + b; }", [{ args: [1, 2] }, { args: [10, -4] }]);
    expect(out.results.map((r) => r.value)).toEqual([3, 6]);
    expect(out.results.every((r) => r.ok && r.ms >= 0)).toBe(true);
  });

  it("reports syntax errors and a missing solve function", () => {
    expect(run("function solve( {", [{ args: [] }]).compileError).toMatch(/./);
    expect(run("const x = 1;", [{ args: [] }]).compileError).toBe("Define a function named solve.");
    expect(run("let solve = 5;", [{ args: [] }]).compileError).toBe("Define a function named solve.");
  });

  it("isolates runtime errors per case and keeps going", () => {
    const out = run("function solve(x) { if (x < 0) throw new Error('negative!'); return x; }", [{ args: [1] }, { args: [-1] }, { args: [2] }]);
    expect(out.results.map((r) => r.ok)).toEqual([true, false, true]);
    expect(out.results[1].error).toBe("negative!");
    expect(run("function solve() { null.x; }", [{ args: [] }]).results[0].error).toMatch(/null|Cannot read/);
    expect(run("function solve() { throw 'plain string'; }", [{ args: [] }]).results[0].error).toBe("plain string");
  });

  it("captures console output per case, formats objects, and caps the log size", () => {
    const out = run("function solve(n) { console.log('n =', n, {a: [1]}); console.warn('w'); return n; }", [{ args: [1] }, { args: [2] }]);
    expect(out.results[0].logs).toEqual(['n = 1 {"a":[1]}', "w"]);
    expect(out.results[1].logs[0]).toBe('n = 2 {"a":[1]}');
    const spam = run("function solve() { for (let i = 0; i < 1000; i++) console.log(i); }", [{ args: [] }]);
    expect(spam.results[0].logs).toHaveLength(200);
  });

  it("gives every case its own copy of the arguments", () => {
    const args = [[3, 1, 2]];
    const out = run("function solve(a) { a.sort(); return a; }", [{ args }, { args }]);
    expect(out.results.map((r) => r.value)).toEqual([[1, 2, 3], [1, 2, 3]]);
    expect(args[0]).toEqual([3, 1, 2]);
  });

  it("returns awkward values safely (undefined, NaN, Infinity, Map, functions)", () => {
    const out = run(
      "function solve(k) { return [undefined, NaN, Infinity, new Map([[1, 2]]), () => 1][k]; }",
      [0, 1, 2, 3, 4].map((k) => ({ args: [k] })),
    );
    expect(out.results[0].value).toBeUndefined();
    expect(Number.isNaN(out.results[1].value)).toBe(true);
    expect(out.results[2].value).toBe(Infinity);
    expect(out.results[3].value).toBeInstanceOf(Map);
    expect(typeof out.results[4].value).toBe("string"); // functions cannot be cloned
  });

  it("user code sees the stubbed console, not the real one", () => {
    const spy = vi.spyOn(console, "log").mockImplementation(() => {});
    run("function solve() { console.log('hidden'); }", [{ args: [] }]);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it("exposes the core as a string (so the worker and tests share one implementation)", () => {
    expect(typeof SANDBOX_CORE).toBe("string");
    expect(SANDBOX_CORE).toContain("function executeCases");
  });
});

describe("all interview solutions run correctly through the sandbox core", () => {
  const coding = QUESTIONS.filter((q) => q.kind === "coding");
  it.each(coding.map((q) => [q.title, q]))("%s", (_title, q) => {
    const out = run(q.solution.code, q.solution.tests.map(({ args }) => ({ args })));
    expect(out.compileError).toBeUndefined();
    out.results.forEach((result, i) => {
      expect(result.ok, `${q.slug}: ${result.error}`).toBe(true);
      expect(answersMatch(result.value, q.solution.tests[i].expected, q.compare)).toBe(true);
    });
  });
});

/** A fake Worker that runs the real core synchronously (jsdom has no Worker). */
function makeWorker({ respond = true, crash = false } = {}) {
  const instances = [];
  class FakeWorker {
    constructor(url) {
      this.url = url;
      this.terminated = false;
      instances.push(this);
    }
    postMessage(data) {
      queueMicrotask(() => {
        if (this.terminated) return;
        if (crash) this.onerror?.({ message: "boom", preventDefault() {} });
        else if (respond) this.onmessage?.({ data: execute(data.code, data.cases, now) });
      });
    }
    terminate() {
      this.terminated = true;
    }
  }
  return { FakeWorker, instances };
}

describe("runInSandbox", () => {
  afterEach(() => vi.useRealTimers());
  const base = (extra) => ({ createUrl: () => "blob:fake", revokeUrl: vi.fn(), ...extra });

  it("resolves ok with results and cleans up the worker and URL exactly once", async () => {
    const { FakeWorker, instances } = makeWorker();
    const options = base({ WorkerClass: FakeWorker });
    const out = await runInSandbox({ code: "function solve(x) { return x * 2; }", cases: [{ args: [21] }] }, options);
    expect(out.status).toBe("ok");
    expect(out.results[0].value).toBe(42);
    expect(instances[0].terminated).toBe(true);
    expect(options.revokeUrl).toHaveBeenCalledTimes(1);
  });

  it("reports compile errors", async () => {
    const { FakeWorker } = makeWorker();
    const out = await runInSandbox({ code: "function solve( {", cases: [{ args: [] }] }, base({ WorkerClass: FakeWorker }));
    expect(out.status).toBe("compile-error");
    expect(out.message).toBeTruthy();
  });

  it("times out when the worker never answers (an infinite loop) and terminates it", async () => {
    vi.useFakeTimers();
    const { FakeWorker, instances } = makeWorker({ respond: false });
    const options = base({ WorkerClass: FakeWorker, timeoutMs: 1500 });
    const promise = runInSandbox({ code: "function solve() { for(;;); }", cases: [{ args: [] }] }, options);
    await vi.advanceTimersByTimeAsync(1600);
    expect(await promise).toEqual({ status: "timeout", timeoutMs: 1500 });
    expect(instances[0].terminated).toBe(true);
    expect(options.revokeUrl).toHaveBeenCalledTimes(1);
  });

  it("ignores a late response after the timeout and never resolves twice", async () => {
    vi.useFakeTimers();
    const { FakeWorker, instances } = makeWorker({ respond: false });
    const promise = runInSandbox({ code: "function solve() {}", cases: [{ args: [] }] }, base({ WorkerClass: FakeWorker, timeoutMs: 100 }));
    await vi.advanceTimersByTimeAsync(200);
    expect((await promise).status).toBe("timeout");
    instances[0].onmessage?.({ data: { results: [] } }); // late message: no effect, no throw
  });

  it("reports a crashed worker", async () => {
    const { FakeWorker } = makeWorker({ crash: true });
    const out = await runInSandbox({ code: "function solve() {}", cases: [{ args: [] }] }, base({ WorkerClass: FakeWorker }));
    expect(out).toEqual({ status: "error", message: "boom" });
  });

  it("reports unsupported browsers and startup failures without throwing", async () => {
    expect((await runInSandbox({ code: "", cases: [] }, { WorkerClass: null })).status).toBe("unsupported");
    class Broken {
      constructor() {
        throw new Error("blocked by CSP");
      }
    }
    const out = await runInSandbox({ code: "", cases: [] }, base({ WorkerClass: Broken }));
    expect(out).toEqual({ status: "error", message: "blocked by CSP" });
  });
});

describe("answer comparison", () => {
  it("compares structurally and folds -0 into 0", () => {
    expect(answersMatch([1, [2, 3]], [1, [2, 3]])).toBe(true);
    expect(answersMatch([1, 2], [2, 1])).toBe(false);
    expect(answersMatch(-0, 0)).toBe(true);
    expect(answersMatch(NaN, NaN)).toBe(true);
    expect(answersMatch(Infinity, Infinity)).toBe(true);
    expect(answersMatch(undefined, null)).toBe(false);
    expect(answersMatch("5", 5)).toBe(false);
  });

  it("unordered-nested ignores row order and order inside rows (3Sum-style answers)", () => {
    expect(answersMatch([[0, -1, 1], [2, -2, 0]], [[-2, 0, 2], [-1, 0, 1]], "unordered-nested")).toBe(true);
    expect(answersMatch([[1, 2]], [[1, 3]], "unordered-nested")).toBe(false);
    expect(canonicalAnswer([[3, 1]], "unordered-nested")).toBe("[[1,3]]");
  });

  it("describes values compactly", () => {
    expect(describeValue([1, 2])).toBe("[1,2]");
    expect(describeValue(undefined)).toBe("undefined");
    expect(describeValue("x".repeat(500))).toHaveLength(160);
  });
});
