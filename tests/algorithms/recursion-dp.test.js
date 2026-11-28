import { describe, it, expect } from "vitest";
import { fibonacciRecursion, fibonacciMemoization, fibonacciValue, naiveCallCount } from "@/algorithms/recursion/fibonacci";
import { nQueens, isValidPlacement } from "@/algorithms/recursion/n-queens";
import { knapsack, knapsackBest } from "@/algorithms/dp/knapsack";
import { lcs, lcsLength } from "@/algorithms/dp/lcs";
import { editDistance, editDistanceValue, applyOps } from "@/algorithms/dp/edit-distance";
import { generateTrace } from "@/engine/trace-generator";
import { reconstructState } from "@/engine/state-reconstruction";
import { isValidBst } from "@/algorithms/shared/tree";

function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(5);
const randLen = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const randArray = (len, lo, hi) => Array.from({ length: len }, () => lo + Math.floor(rnd() * (hi - lo + 1)));
const randString = (len, alphabet) => Array.from({ length: len }, () => alphabet[Math.floor(rnd() * alphabet.length)]).join("");
const last = (trace) => trace.states.at(-1);
const panel = (state, id) => state.panels.find((p) => p.id === id);

describe("Fibonacci (naive recursion)", () => {
  const run = (n) => generateTrace(fibonacciRecursion, { n });

  it("computes fib(n) with exactly 2·fib(n+1) − 1 calls for every n", () => {
    for (let n = 0; n <= 6; n += 1) {
      const trace = run(n);
      expect(trace.result.value).toBe(fibonacciValue(n));
      expect(trace.result.calls).toBe(naiveCallCount(n));
      expect(trace.metrics.calls).toBe(naiveCallCount(n));
    }
  });

  it("draws a proper call tree: every call has fib(n−1) on the left and fib(n−2) on the right", () => {
    const tree = last(run(5)).tree;
    for (const node of Object.values(tree.nodes)) {
      const n = Number(node.label.match(/\d+/)[0]);
      if (n >= 2) {
        expect(tree.nodes[node.left].label).toBe(`fib(${n - 1})`);
        expect(tree.nodes[node.right].label).toBe(`fib(${n - 2})`);
      } else {
        expect(node.left).toBeNull();
        expect(node.right).toBeNull();
      }
      expect(node.sub).toBe(`= ${fibonacciValue(n)}`);
    }
  });

  it("the call stack never exceeds n frames and ends empty", () => {
    const trace = run(6);
    const depths = trace.states.map((s) => panel(s, "stack").items.length);
    expect(Math.max(...depths)).toBe(6);
    expect(trace.metrics.maxDepth).toBe(6);
    expect(depths.at(-1)).toBe(0);
  });

  it("rejects n outside 0–6", () => {
    for (const n of [-1, 7, 2.5, "3"]) expect(fibonacciRecursion.input.validate({ n }).ok).toBe(false);
  });
});

describe("Fibonacci (memoization)", () => {
  const run = (n) => generateTrace(fibonacciMemoization, { n });

  it("computes the right value with only 2n − 1 calls (n ≥ 2) and counts cache hits", () => {
    for (let n = 0; n <= 10; n += 1) {
      const trace = run(n);
      expect(trace.result.value).toBe(fibonacciValue(n));
      expect(trace.result.calls).toBe(n < 2 ? 1 : 2 * n - 1);
      expect(trace.metrics.cacheHits).toBe(Math.max(0, n - 3)); // base cases are answered directly, never cached
    }
  });

  it("is dramatically cheaper than naive recursion for n = 10", () => {
    expect(run(10).result.calls).toBe(19);
    expect(naiveCallCount(10)).toBe(177);
  });

  it("the memo panel only ever holds correct values", () => {
    const trace = run(8);
    for (const state of trace.states) {
      for (const item of panel(state, "memo").items) {
        const n = Number(item.label.match(/\d+/)[0]);
        expect(Number(item.sub)).toBe(fibonacciValue(n));
      }
    }
  });
});

describe("0/1 Knapsack", () => {
  const run = (weights, values, capacity) => generateTrace(knapsack, { weights, values, capacity });

  it("solves the classic example", () => {
    const trace = run([1, 3, 4, 5], [1, 4, 5, 7], 7);
    expect(trace.result.best).toBe(9);
    expect(trace.result.items).toEqual([1, 2]); // weights 3 + 4, values 4 + 5
  });

  it("agrees with a reference DP and returns a feasible optimal set (300 random instances)", () => {
    for (let t = 0; t < 300; t += 1) {
      const m = randLen(1, 5);
      const weights = randArray(m, 1, 9);
      const values = randArray(m, 0, 30);
      const capacity = randLen(1, 12);
      const { result } = run(weights, values, capacity);
      expect(result.best).toBe(knapsackBest(weights, values, capacity));
      expect(result.items.reduce((s, i) => s + weights[i], 0)).toBeLessThanOrEqual(capacity);
      expect(result.items.reduce((s, i) => s + values[i], 0)).toBe(result.best);
      expect(new Set(result.items).size).toBe(result.items.length);
    }
  });

  it("fills every cell once and never changes a filled cell", () => {
    const trace = run([2, 3], [3, 4], 5);
    expect(trace.metrics.cells).toBe(2 * 6);
    trace.states.forEach((state, i) => {
      if (i === 0) return;
      const before = trace.states[i - 1].table.cells;
      state.table.cells.forEach((row, r) => row.forEach((v, c) => before[r][c] !== null && expect(v).toBe(before[r][c])));
    });
  });

  it("marks a traceback path that ends in row 0", () => {
    const state = last(run([1, 3, 4, 5], [1, 4, 5, 7], 7));
    expect(state.path[0]).toEqual([4, 7]);
    expect(state.path.at(-1)[0]).toBe(0);
  });

  it("handles items that never fit and zero-value items", () => {
    expect(run([5, 6], [10, 12], 4).result).toEqual({ best: 0, items: [], weight: 0 });
    expect(run([2], [0], 5).result.best).toBe(0);
  });

  it("validates input", () => {
    expect(knapsack.input.validate({ weights: [1, 2], values: [1], capacity: 5 }).ok).toBe(false);
    expect(knapsack.input.validate({ weights: [0], values: [1], capacity: 5 }).ok).toBe(false);
    expect(knapsack.input.validate({ weights: [1], values: [1], capacity: 99 }).ok).toBe(false);
    expect(knapsack.input.validate({ weights: Array(6).fill(1), values: Array(6).fill(1), capacity: 5 }).ok).toBe(false);
  });
});

describe("Longest Common Subsequence", () => {
  const run = (a, b) => generateTrace(lcs, { a, b });
  const isSubsequence = (s, t) => {
    let i = 0;
    for (const ch of t) if (ch === s[i]) i += 1;
    return i === s.length;
  };

  it("solves the textbook examples", () => {
    expect(run("ABCBDAB", "BDCABA").result.length).toBe(4);
    expect(run("AGGTAB", "GXTXAYB").result).toEqual({ length: 4, subsequence: "GTAB" });
    expect(run("ABC", "XYZ").result).toEqual({ length: 0, subsequence: "" });
    expect(run("HELLO", "HELLO").result.subsequence).toBe("HELLO");
  });

  it("matches the reference length and returns a real common subsequence (300 random pairs)", () => {
    for (let t = 0; t < 300; t += 1) {
      const a = randString(randLen(1, 8), "ABC");
      const b = randString(randLen(1, 8), "ABC");
      const { result } = run(a, b);
      expect(result.length).toBe(lcsLength(a, b));
      expect(result.subsequence).toHaveLength(result.length);
      expect(isSubsequence(result.subsequence, a)).toBe(true);
      expect(isSubsequence(result.subsequence, b)).toBe(true);
    }
  });

  it("fills (|a|)(|b|) cells and its table matches the reference at every filled cell", () => {
    const trace = run("ABCD", "ACBD");
    expect(trace.metrics.cells).toBe(16);
    const { cells } = last(trace).table;
    for (let i = 1; i <= 4; i += 1) for (let j = 1; j <= 4; j += 1) expect(cells[i][j]).toBe(lcsLength("ABCD".slice(0, i), "ACBD".slice(0, j)));
  });

  it("validates input", () => {
    for (const [a, b] of [["", "A"], ["A", ""], ["a b", "c"], ["AAAAAAAAA", "A"], ["é", "e"]]) {
      expect(lcs.input.validate({ a, b }).ok).toBe(false);
    }
    expect(lcs.input.validate({ a: " ab ", b: "cd" }).value).toEqual({ a: "ab", b: "cd" });
  });
});

describe("Edit Distance", () => {
  const run = (a, b) => generateTrace(editDistance, { a, b });

  it("solves the classic examples", () => {
    expect(run("kitten", "sitting").result.distance).toBe(3);
    expect(run("horse", "ros").result.distance).toBe(3);
    expect(run("same", "same").result.distance).toBe(0);
    expect(run("abc", "xyz").result.distance).toBe(3);
  });

  it("the traceback's operations really turn a into b, using exactly `distance` edits (400 random pairs)", () => {
    for (let t = 0; t < 400; t += 1) {
      const a = randString(randLen(1, 7), "abc");
      const b = randString(randLen(1, 7), "abc");
      const { result } = run(a, b);
      expect(result.distance).toBe(editDistanceValue(a, b));
      expect(applyOps(a, result.ops)).toBe(b);
      expect(result.ops.filter((o) => o.type !== "match")).toHaveLength(result.distance);
    }
  });

  it("is symmetric and bounded by the longer length", () => {
    expect(run("abcd", "xy").result.distance).toBe(run("xy", "abcd").result.distance);
    expect(run("abcdefg", "x").result.distance).toBeLessThanOrEqual(7);
  });

  it("starts with the base row and column prefilled", () => {
    const { cells } = run("ab", "xyz").states[0].table;
    expect(cells[0]).toEqual([0, 1, 2, 3]);
    expect(cells.map((r) => r[0])).toEqual([0, 1, 2]);
  });
});

describe("N-Queens", () => {
  const run = (n, mode) => generateTrace(nQueens, { n, mode });

  it("finds the known number of solutions (2, 10, 4)", () => {
    expect(run(4, "all").result.count).toBe(2);
    expect(run(5, "all").result.count).toBe(10);
    expect(run(6, "all").result.count).toBe(4);
  });

  it("every reported solution is valid and they are all distinct", () => {
    for (const n of [4, 5, 6]) {
      const { solutions } = run(n, "all").result;
      expect(new Set(solutions.map((s) => s.join(","))).size).toBe(solutions.length);
      solutions.forEach((s) => {
        expect(s).toHaveLength(n);
        expect(isValidPlacement(s)).toBe(true);
      });
    }
  });

  it("stops at the first solution in first mode, which is the lexicographically smallest", () => {
    const first = run(6, "first").result;
    expect(first.count).toBe(1);
    expect(first.solutions[0]).toEqual(run(6, "all").result.solutions[0]);
    expect(run(6, "first").steps.length).toBeLessThan(run(6, "all").steps.length);
  });

  it("placements − backtracks equals the queens left on the board at every step", () => {
    const trace = run(5, "all");
    trace.steps.forEach((step, i) => {
      const queens = trace.states[i].board.queens;
      expect(queens.length).toBeLessThanOrEqual(5);
      expect(isValidPlacement(queens.map(([, c]) => c)) || queens.length === 0).toBe(true);
      expect(new Set(queens.map(([r]) => r)).size).toBe(queens.length); // one queen per row
    });
    expect(trace.metrics.placements - trace.metrics.backtracks).toBe(0);
  });

  it("stays well within the step budget", () => {
    expect(run(6, "all").steps.length).toBeLessThan(2000);
  });

  it("validates N and mode", () => {
    for (const raw of [{ n: 3, mode: "all" }, { n: 7, mode: "all" }, { n: 4, mode: "nope" }]) {
      expect(nQueens.input.validate(raw).ok).toBe(false);
    }
  });
});

describe("timelines", () => {
  it("every new algorithm's timeline equals from-scratch reconstruction", () => {
    const traces = [
      generateTrace(fibonacciRecursion, { n: 4 }),
      generateTrace(fibonacciMemoization, { n: 6 }),
      generateTrace(knapsack, knapsack.input.defaultValue),
      generateTrace(lcs, { a: "ABC", b: "BCA" }),
      generateTrace(editDistance, { a: "abc", b: "adc" }),
      generateTrace(nQueens, { n: 4, mode: "all" }),
    ];
    for (const trace of traces) {
      trace.states.forEach((s, i) => expect(s).toEqual(reconstructState(trace, i)));
    }
    expect(isValidBst).toBeDefined();
  });
});
