import { makeItems, randomArray, randomInt, validateIntegerArray } from "../shared/array-input";
import { listPanel } from "../shared/panels";

const LIMITS = { minLength: 2, maxLength: 12, minValue: -99, maxValue: 999 };
const MAX_K = 100;

const phasePanel = (current, done) =>
  listPanel(
    "phases",
    "Three reversals",
    [
      { id: "p0", label: "1 · reverse all" },
      { id: "p1", label: "2 · reverse first k" },
      { id: "p2", label: "3 · reverse the rest" },
    ].map((item, i) => ({ ...item, tone: done.includes(i) ? "done" : i === current ? "active" : undefined })),
    { wide: true },
  );

export const rotateArray = {
  id: "rotate-array",
  slug: "rotate-array",
  name: "Rotate Array (Three Reversals)",
  category: "arrays",
  technique: "two-pointers",
  difficulty: "intermediate",
  keywords: ["rotate", "reverse", "in-place", "cyclic shift", "two pointers"],
  shortDescription:
    "Rotates an array right by k places in place using three simple reversals.",
  problem:
    "Rotate an array to the right by k steps in place, using O(1) extra space.",
  whenToUse:
    "Shifting buffers, circular windows and string rotations without allocating a copy. Reversing the whole array moves the last k elements to the front, and two more reversals restore their internal order.",
  complexity: {
    time: { best: "O(n)", average: "O(n)", worst: "O(n)" },
    space: "O(1)",
  },
  visualization: {
    type: "array",
    config: { mode: "cells", rangeLabel: "reversing", legend: ["swap", "sorted"], sortedLabel: "Reversed" },
  },
  inputEditor: "array-param",
  pseudocode: [
    { id: "proc", text: "procedure rotate(A, k)", indent: 0 },
    { id: "norm", text: "k ← k mod n", indent: 1 },
    { id: "all", text: "reverse(A, 0, n − 1)", indent: 1 },
    { id: "first", text: "reverse(A, 0, k − 1)", indent: 1 },
    { id: "rest", text: "reverse(A, k, n − 1)", indent: 1 },
    { id: "swap", text: "reverse: swap(A[l], A[r]); l++; r−−", indent: 2 },
  ],
  metrics: [
    { key: "swaps", label: "Swaps", description: "Pairs of elements exchanged while reversing." },
    { key: "reversals", label: "Reversals", description: "Non-empty ranges reversed (at most 3)." },
  ],
  input: {
    defaultValue: { array: [1, 2, 3, 4, 5, 6, 7], k: 3 },
    limits: LIMITS,
    param: { key: "k", label: "Rotate right by k", help: `A whole number from 0 to ${MAX_K}. Values above the length wrap around.` },
    examples: [
      { label: "Random", build: () => ({ array: randomArray(8, 1, 50), k: randomInt(1, 7) }) },
      { label: "k larger than n", build: () => ({ array: [1, 2, 3, 4, 5], k: 12 }) },
      { label: "k = 0", build: () => ({ array: [1, 2, 3, 4], k: 0 }) },
    ],
    validate(raw) {
      const errors = validateIntegerArray(raw?.array, LIMITS);
      if (!Number.isInteger(raw?.k) || raw.k < 0 || raw.k > MAX_K) {
        errors.push(`k must be a whole number from 0 to ${MAX_K}.`);
      }
      return errors.length ? { ok: false, errors } : { ok: true, value: { array: [...raw.array], k: raw.k } };
    },
  },
  describeInput: ({ array, k }) =>
    `Rotate [${array.join(", ")}] to the right by ${k}. We will reverse the whole array, then the first k elements, then the rest.`,
  createInitialState: ({ array }) => ({
    items: makeItems(array),
    range: null,
    sorted: [],
    panels: [phasePanel(-1, [])],
  }),

  run({ array, k: rawK }, tracer) {
    const a = makeItems(array);
    const n = a.length;
    const k = rawK % n;
    const values = () => a.map((e) => e.value);
    const reversedMarks = [];

    tracer.emit({
      type: "normalize",
      line: "norm",
      explanation:
        k === rawK
          ? `Rotating right by k = ${k}.`
          : `Rotating by ${rawK} is the same as rotating by ${rawK} mod ${n} = ${k}.`,
      variables: { n, k },
    });

    const reverse = (from, to, phase, lineId, label) => {
      if (from >= to) {
        tracer.emit({
          type: "skip",
          line: lineId,
          explanation: `${label} covers ${from > to ? "no" : "one"} element${from > to ? "s" : ""}, so there is nothing to reverse.`,
          patch: { panels: [phasePanel(phase, [...Array(phase).keys()])], range: null },
          variables: { from, to },
        });
        return;
      }
      tracer.count("reversals");
      tracer.emit({
        type: "reverse-start",
        line: lineId,
        explanation: `${label}: reverse indices ${from}–${to}.`,
        patch: { range: [from, to], panels: [phasePanel(phase, [...Array(phase).keys()])] },
        variables: { from, to },
      });
      let l = from;
      let r = to;
      while (l < r) {
        [a[l], a[r]] = [a[r], a[l]];
        tracer.count("swaps");
        tracer.emit({
          type: "swap",
          line: "swap",
          explanation: `Swap A[${l}] and A[${r}]: the array is now [${values().join(", ")}].`,
          patch: { items: a },
          focus: { swapping: [l, r], pointers: { l, r } },
          variables: { l, r },
        });
        l += 1;
        r -= 1;
      }
      reversedMarks.push(...Array.from({ length: to - from + 1 }, (_, i) => from + i));
    };

    reverse(0, n - 1, 0, "all", "Step 1 (whole array)");
    reverse(0, k - 1, 1, "first", "Step 2 (first k elements)");
    reverse(k, n - 1, 2, "rest", "Step 3 (remaining elements)");

    tracer.emit({
      type: "complete",
      line: "rest",
      explanation: `Rotated right by ${k}: [${values().join(", ")}].`,
      patch: { items: a, range: null, panels: [phasePanel(-1, [0, 1, 2])], sorted: Array.from({ length: n }, (_, i) => i) },
    });
    return values();
  },
};
