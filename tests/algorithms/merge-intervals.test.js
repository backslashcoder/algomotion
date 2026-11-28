import { describe, it, expect } from "vitest";
import { mergeIntervals, mergeReference } from "@/algorithms/arrays/merge-intervals";
import { generateTrace } from "@/engine/trace-generator";
import { reconstructState } from "@/engine/state-reconstruction";

function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(13);
const randInt = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const run = (intervals) => generateTrace(mergeIntervals, { intervals });

describe("Merge Intervals", () => {
  it("merges the default example into three blocks", () => {
    expect(run(mergeIntervals.input.defaultValue.intervals).result).toEqual([[1, 6], [8, 12], [15, 18]]);
  });

  it("matches a reference merge and covers exactly the same points (400 random inputs)", () => {
    for (let t = 0; t < 400; t += 1) {
      const intervals = Array.from({ length: randInt(1, 8) }, () => {
        const a = randInt(0, 24);
        return [a, a + randInt(0, 6)];
      });
      const trace = run(intervals);
      expect(trace.result).toEqual(mergeReference(intervals));
      const merged = trace.result;
      for (let i = 1; i < merged.length; i += 1) expect(merged[i][0]).toBeGreaterThan(merged[i - 1][1]);
      for (let x = 0; x <= 30; x += 1) {
        const inInput = intervals.some(([s, e]) => s <= x && x <= e);
        expect(merged.some(([s, e]) => s <= x && x <= e)).toBe(inInput);
      }
      expect(trace.metrics.merges + trace.metrics.blocks).toBe(intervals.length);
      expect(trace.metrics.comparisons).toBe(intervals.length - 1);
    }
  });

  it("treats touching intervals as overlapping and keeps nested intervals inside the block", () => {
    expect(run([[1, 4], [4, 5]]).result).toEqual([[1, 5]]);
    expect(run([[1, 10], [2, 3], [4, 8]]).result).toEqual([[1, 10]]);
    expect(run([[1, 2], [4, 5]]).result).toEqual([[1, 2], [4, 5]]);
    expect(run([[3, 3]]).result).toEqual([[3, 3]]);
  });

  it("the sort step puts rows in start order and stable ids track each interval", () => {
    const trace = run([[8, 10], [1, 3], [2, 6]]);
    const sorted = trace.states[1].intervals;
    expect(sorted.map((i) => i.start)).toEqual([1, 2, 8]);
    expect(new Set(sorted.map((i) => i.id)).size).toBe(3);
    expect(trace.states[0].intervals.map((i) => i.start)).toEqual([8, 1, 2]);
  });

  it("the open block's end marker matches the last merged block at every step", () => {
    const trace = run([[1, 3], [2, 6], [8, 10], [15, 18]]);
    for (const state of trace.states) {
      if (state.merged.length) expect(state.cursor).toBe(state.merged.at(-1).end);
    }
    expect(trace.states.at(-1).open).toBe(false);
  });

  it("explains gaps, merges and containment in the text", () => {
    const text = run([[1, 10], [2, 3], [12, 14]]).steps.map((s) => s.explanation).join("\n");
    expect(text).toContain("lies completely inside the block");
    expect(text).toContain("there is a gap");
  });

  it("timeline equals from-scratch reconstruction", () => {
    const trace = run([[8, 10], [1, 3], [2, 6]]);
    trace.states.forEach((s, i) => expect(s).toEqual(reconstructState(trace, i)));
  });

  it("validates input", () => {
    for (const intervals of [[], Array(9).fill([1, 2]), [[5, 2]], [[1, 31]], [[-1, 2]], [[1.5, 2]]]) {
      expect(mergeIntervals.input.validate({ intervals }).ok).toBe(false);
    }
  });
});
