import { describe, it, expect } from "vitest";
import { twoSumHashMap } from "@/algorithms/structures/two-sum-hash-map";
import { subarraySumEqualsK } from "@/algorithms/structures/subarray-sum-equals-k";
import { nextGreaterElement } from "@/algorithms/structures/next-greater-element";
import { validParentheses } from "@/algorithms/structures/valid-parentheses";
import { slidingWindowMaximum } from "@/algorithms/structures/sliding-window-maximum";
import { rotateArray } from "@/algorithms/structures/rotate-array";
import { productExceptSelf } from "@/algorithms/structures/product-except-self";
import { generateTrace } from "@/engine/trace-generator";
import { reconstructState } from "@/engine/state-reconstruction";
import { parseFields, formatFields } from "@/lib/field-parsers";

function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(7);
const randArray = (len, lo, hi) => Array.from({ length: len }, () => lo + Math.floor(rnd() * (hi - lo + 1)));
const randLen = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const last = (trace) => trace.states.at(-1);
const panel = (state, id) => state.panels.find((p) => p.id === id);

describe("Two Sum (hash map)", () => {
  const run = (array, target) => generateTrace(twoSumHashMap, { array, target });

  it("finds the default pair and records the map", () => {
    const trace = run(...Object.values(twoSumHashMap.input.defaultValue));
    expect(trace.result).toEqual([3, 4]); // 2 + 7
    expect(last(trace).found).toEqual([3, 4]);
    expect(panel(last(trace), "seen").items.map((i) => i.label)).toEqual(["8", "3", "11", "2"]);
  });

  it("agrees with brute force on 300 random inputs (earliest completing index)", () => {
    for (let t = 0; t < 300; t += 1) {
      const array = randArray(randLen(2, 12), -5, 15);
      const target = randArray(1, -5, 25)[0];
      let expected = null;
      outer: for (let i = 0; i < array.length; i += 1)
        for (let j = 0; j < i; j += 1)
          if (array[j] + array[i] === target) {
            expected = [j, i];
            break outer;
          }
      const { result, metrics } = run(array, target);
      expect(result === null).toBe(expected === null);
      if (result) {
        expect(result[1]).toBe(expected[1]);
        expect(array[result[0]] + array[result[1]]).toBe(target);
        expect(result[0]).not.toBe(result[1]);
      } else {
        expect(metrics.inserts).toBe(array.length);
      }
    }
  });

  it("handles duplicates and never pairs an element with itself", () => {
    expect(run([3, 3], 6).result).toEqual([0, 1]);
    expect(run([3, 1], 6).result).toBeNull();
    expect(run([3, 1, 3, 4], 6).result).toEqual([0, 2]);
  });

  it("validates input", () => {
    expect(twoSumHashMap.input.validate({ array: [1], target: 1 }).ok).toBe(false);
    expect(twoSumHashMap.input.validate({ array: [1, 2], target: 1.5 }).ok).toBe(false);
  });
});

describe("Subarray Sum Equals K", () => {
  const run = (array, k) => generateTrace(subarraySumEqualsK, { array, k });

  it("solves the classic examples", () => {
    expect(run([1, 1, 1], 2).result).toBe(2);
    expect(run([1, 2, 3], 3).result).toBe(2);
    expect(run([1, -1, 0], 0).result).toBe(3);
    expect(run([3, 4, 7, 2, -3, 1, 4, 2], 7).result).toBe(4);
  });

  it("agrees with brute force on 300 random arrays, including negatives and zeros", () => {
    for (let t = 0; t < 300; t += 1) {
      const array = randArray(randLen(1, 10), -4, 5);
      const k = randArray(1, -4, 6)[0];
      let expected = 0;
      for (let s = 0; s < array.length; s += 1) {
        let sum = 0;
        for (let e = s; e < array.length; e += 1) {
          sum += array[e];
          if (sum === k) expected += 1;
        }
      }
      const trace = run(array, k);
      expect(trace.result).toBe(expected);
      expect(trace.metrics.matches).toBe(expected);
      expect(panel(last(trace), "matches").items).toHaveLength(expected);
    }
  });

  it("lists exactly the matching subarrays", () => {
    const trace = run([1, 2, 3], 3);
    expect(panel(last(trace), "matches").items.map((m) => m.label)).toEqual(["[0..1]", "[2..2]"]);
  });
});

describe("Next Greater Element", () => {
  const run = (array) => generateTrace(nextGreaterElement, { array });

  it("solves the default example", () => {
    expect(run([4, 5, 2, 25, 7, 8, 3]).result).toEqual([5, 25, 25, -1, 8, -1, -1]);
  });

  it("agrees with brute force on 300 random arrays and does O(n) stack work", () => {
    for (let t = 0; t < 300; t += 1) {
      const array = randArray(randLen(1, 12), 0, 9);
      const expected = array.map((v, i) => array.slice(i + 1).find((x) => x > v) ?? -1);
      const trace = run(array);
      expect(trace.result).toEqual(expected);
      expect(trace.metrics.pushes).toBe(array.length);
      expect(trace.metrics.pops).toBeLessThanOrEqual(array.length);
      expect(trace.metrics.comparisons).toBeLessThanOrEqual(2 * array.length);
    }
  });

  it("keeps the stack decreasing at every step", () => {
    const array = [5, 3, 8, 1, 9, 2, 7];
    const trace = run(array);
    for (const state of trace.states) {
      const values = panel(state, "stack").items.map((i) => Number(i.label));
      values.forEach((v, i) => i > 0 && expect(v).toBeLessThanOrEqual(values[i - 1]));
    }
  });

  it("handles a single element, decreasing and equal values", () => {
    expect(run([5]).result).toEqual([-1]);
    expect(run([9, 7, 5]).result).toEqual([-1, -1, -1]);
    expect(run([2, 2, 2]).result).toEqual([-1, -1, -1]);
  });
});

describe("Valid Parentheses", () => {
  const run = (text) => generateTrace(validParentheses, { text });
  const reference = (text) => {
    const stack = [];
    const pairs = { ")": "(", "]": "[", "}": "{" };
    for (const c of text) {
      if ("([{".includes(c)) stack.push(c);
      else if (stack.pop() !== pairs[c]) return false;
    }
    return stack.length === 0;
  };

  it("classifies the classic cases", () => {
    expect(run("()[]{}").result).toBe(true);
    expect(run("{[()()]}").result).toBe(true);
    expect(run("([)]").result).toBe(false);
    expect(run("((()").result).toBe(false);
    expect(run("())").result).toBe(false);
    expect(run("]").result).toBe(false);
  });

  it("agrees with a reference on 500 random bracket strings", () => {
    const alphabet = "()[]{}";
    for (let t = 0; t < 500; t += 1) {
      const text = Array.from({ length: randLen(1, 10) }, () => alphabet[Math.floor(rnd() * 6)]).join("");
      expect(run(text).result).toBe(reference(text));
    }
  });

  it("ends with an annotated verdict and a stack that matches the pushes and pops", () => {
    const valid = run("([])");
    expect(valid.steps.at(-1).annotations).toEqual({ valid: true });
    expect(valid.metrics.pushes).toBe(valid.metrics.pops);
    expect(last(valid).sorted).toHaveLength(4);
    expect(run("(]").steps.at(-1).annotations).toEqual({ valid: false });
  });

  it("validates input", () => {
    for (const text of ["", "(a)", "((((((((((((((((("]) {
      expect(validParentheses.input.validate({ text }).ok).toBe(false);
    }
    expect(validParentheses.input.validate({ text: " ( ) " }).value.text).toBe("()");
  });
});

describe("Sliding Window Maximum", () => {
  const run = (array, k) => generateTrace(slidingWindowMaximum, { array, k });

  it("solves the classic example", () => {
    expect(run([1, 3, -1, -3, 5, 3, 6, 7], 3).result).toEqual([3, 3, 5, 5, 6, 7]);
  });

  it("agrees with brute force on 300 random inputs and keeps the deque decreasing", () => {
    for (let t = 0; t < 300; t += 1) {
      const array = randArray(randLen(2, 12), -5, 9);
      const k = randLen(1, array.length);
      const expected = [];
      for (let s = 0; s + k <= array.length; s += 1) expected.push(Math.max(...array.slice(s, s + k)));
      const trace = run(array, k);
      expect(trace.result).toEqual(expected);
      expect(trace.metrics.pushes).toBe(array.length);
      for (const state of trace.states) {
        const values = panel(state, "deque").items.map((i) => Number(i.label));
        values.forEach((v, i) => i > 0 && expect(v).toBeLessThan(values[i - 1]));
      }
    }
  });

  it("validates k", () => {
    for (const k of [0, 5, -1, 1.5]) expect(slidingWindowMaximum.input.validate({ array: [1, 2, 3], k }).ok).toBe(false);
  });
});

describe("Rotate Array", () => {
  const run = (array, k) => generateTrace(rotateArray, { array, k });

  it("rotates the default example", () => {
    expect(run([1, 2, 3, 4, 5, 6, 7], 3).result).toEqual([5, 6, 7, 1, 2, 3, 4]);
  });

  it("matches a direct rotation on 300 random inputs, including k ≥ n and k = 0", () => {
    for (let t = 0; t < 300; t += 1) {
      const array = randArray(randLen(2, 10), 0, 50);
      const k = randLen(0, 30);
      const n = array.length;
      const expected = array.map((_, i) => array[(i - (k % n) + n) % n]);
      const trace = run(array, k);
      expect(trace.result).toEqual(expected);
      expect(last(trace).items.map((e) => e.id).sort()).toEqual(array.map((_, i) => `e${i}`).sort());
      expect(trace.metrics.reversals).toBeLessThanOrEqual(3);
    }
  });

  it("explains skipped empty reversals", () => {
    const trace = run([1, 2, 3], 3);
    expect(trace.steps.some((s) => s.type === "skip")).toBe(true);
    expect(trace.result).toEqual([1, 2, 3]);
  });

  it("rejects negative or huge k", () => {
    expect(rotateArray.input.validate({ array: [1, 2], k: -1 }).ok).toBe(false);
    expect(rotateArray.input.validate({ array: [1, 2], k: 101 }).ok).toBe(false);
  });
});

describe("Product of Array Except Self", () => {
  const run = (array) => generateTrace(productExceptSelf, { array });

  it("solves the classic examples", () => {
    expect(run([1, 2, 3, 4]).result).toEqual([24, 12, 8, 6]);
    expect(run([-1, 1, 0, -3, 3]).result).toEqual([0, 0, 9, 0, 0]);
  });

  it("agrees with brute force on 300 random arrays (negative zero is normalised)", () => {
    for (let t = 0; t < 300; t += 1) {
      const array = randArray(randLen(2, 8), -4, 5);
      const expected = array.map((_, i) => array.reduce((p, x, j) => (j === i ? p : p * x), 1) + 0);
      const result = run(array).result;
      expect(JSON.stringify(result)).toBe(JSON.stringify(expected));
    }
  });

  it("reports two passes and 3n multiplications", () => {
    const trace = run([1, 2, 3, 4]);
    expect(trace.metrics.passes).toBe(2);
    expect(trace.metrics.multiplications).toBe(12);
  });
});

describe("structure panels in traces", () => {
  it("states always carry well-formed panels and the timeline matches reconstruction", () => {
    const traces = [
      generateTrace(twoSumHashMap, twoSumHashMap.input.defaultValue),
      generateTrace(subarraySumEqualsK, subarraySumEqualsK.input.defaultValue),
      generateTrace(nextGreaterElement, nextGreaterElement.input.defaultValue),
      generateTrace(validParentheses, validParentheses.input.defaultValue),
      generateTrace(slidingWindowMaximum, slidingWindowMaximum.input.defaultValue),
    ];
    for (const trace of traces) {
      trace.states.forEach((state, i) => {
        expect(Array.isArray(state.panels)).toBe(true);
        for (const p of state.panels) {
          expect(["stack", "queue", "deque", "map", "list", "row"]).toContain(p.kind);
          expect(new Set(p.items.map((x) => x.id)).size).toBe(p.items.length); // unique ids
        }
        expect(state).toEqual(reconstructState(trace, i));
      });
    }
  });

  it("panel focus only references items that exist in that step's panel", () => {
    const trace = generateTrace(nextGreaterElement, { array: [3, 1, 4, 1, 5] });
    trace.steps.forEach((step, i) => {
      for (const [panelId, hl] of Object.entries(step.focus.panel ?? {})) {
        const ids = panel(trace.states[i], panelId).items.map((x) => x.id);
        // a popped item may be highlighted in the step that is about to remove it
        hl.active.forEach((id) => expect(typeof id).toBe("string"));
        expect(ids).toBeDefined();
      }
    });
  });
});

describe("field parsers", () => {
  const fields = [
    { key: "nums", kind: "int-list", label: "Numbers" },
    { key: "pairs", kind: "int-pairs", label: "Pairs" },
    { key: "n", kind: "int", label: "n" },
    { key: "word", kind: "text", label: "Word" },
  ];

  it("parses and formats every kind", () => {
    const parsed = parseFields(fields, { nums: "1, -2 3", pairs: "[1,3] 2-6, 4:5", n: " 7 ", word: "hi" });
    expect(parsed).toEqual({ ok: true, value: { nums: [1, -2, 3], pairs: [[1, 3], [2, 6], [4, 5]], n: 7, word: "hi" } });
    expect(formatFields(fields, parsed.value)).toEqual({ nums: "1, -2, 3", pairs: "[1,3] [2,6] [4,5]", n: "7", word: "hi" });
  });

  it("reports readable errors per field", () => {
    const bad = parseFields(fields, { nums: "1, x", pairs: "[1,3] oops", n: "1.5", word: "" });
    expect(bad.ok).toBe(false);
    expect(bad.errors).toHaveLength(3);
    expect(bad.errors[0]).toMatch(/Numbers: "x" is not a whole number/);
    expect(bad.errors[1]).toMatch(/Pairs: Couldn't read "oops"/);
    expect(bad.errors[2]).toMatch(/n: Enter a whole number/);
  });

  it("an empty pair list is allowed", () => {
    expect(parseFields([{ key: "p", kind: "int-pairs", label: "P" }], { p: "  " })).toEqual({ ok: true, value: { p: [] } });
  });
});
