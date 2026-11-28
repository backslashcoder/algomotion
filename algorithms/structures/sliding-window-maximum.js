import { makeItems, randomArray, randomInt, validateIntegerArray } from "../shared/array-input";
import { dequePanel, panelFocus, rowPanel } from "../shared/panels";

const LIMITS = { minLength: 2, maxLength: 14, minValue: -99, maxValue: 999 };

function panels(array, deque, maxima) {
  return [
    dequePanel(
      "deque",
      "Deque of indices (values decrease; front = maximum)",
      deque.map((index) => ({ id: `d${index}`, label: String(array[index]), sub: `i=${index}` })),
      { empty: "empty", wide: true },
    ),
    rowPanel(
      "maxima",
      "Window maxima so far",
      maxima.map((value, i) => ({ id: `m${i}`, label: String(value), tone: "done" })),
      { empty: "none yet", wide: true },
    ),
  ];
}

export const slidingWindowMaximum = {
  id: "sliding-window-maximum",
  slug: "sliding-window-maximum",
  name: "Sliding Window Maximum (Monotonic Deque)",
  category: "data-structures",
  technique: "stack",
  difficulty: "advanced",
  keywords: ["monotonic deque", "deque", "sliding window", "maximum", "window max", "queue"],
  shortDescription:
    "Reports the maximum of every window of size k in O(n) with a deque that keeps only useful candidates.",
  problem:
    "Given an array and a window size k, slide the window from left to right and report the maximum of each position.",
  whenToUse:
    "Running maximum or minimum over a moving window: rolling highs, rate limiting, “best value in the last k events”. A heap needs O(log n) per step; a monotonic deque does it in amortised O(1).",
  complexity: {
    time: { best: "O(n)", average: "O(n)", worst: "O(n)" },
    space: "O(k)",
  },
  visualization: {
    type: "array",
    config: { mode: "cells", legend: ["window", "active", "swap"], legendLabels: { window: "Current window", active: "Window maximum", swap: "Removed" } },
  },
  inputEditor: "array-param",
  pseudocode: [
    { id: "proc", text: "procedure windowMax(A, k)", indent: 0 },
    { id: "init", text: "deque ← []; result ← []", indent: 1 },
    { id: "for", text: "for i ← 0 to n − 1", indent: 1 },
    { id: "pop-back", text: "while deque not empty and A[back] ≤ A[i]: pop back", indent: 2 },
    { id: "push", text: "push i to the back", indent: 2 },
    { id: "expire", text: "if front ≤ i − k: pop front", indent: 2 },
    { id: "report", text: "if i ≥ k − 1: append A[front] to result", indent: 2 },
    { id: "done", text: "return result", indent: 1 },
  ],
  metrics: [
    { key: "pushes", label: "Pushes", description: "Indices added to the back of the deque." },
    { key: "pops", label: "Pops", description: "Indices removed from either end of the deque." },
    { key: "comparisons", label: "Comparisons", description: "Times A[back] was compared with the new element." },
  ],
  input: {
    defaultValue: { array: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 },
    limits: LIMITS,
    param: { key: "k", label: "Window size k", help: "A whole number from 1 up to the array length." },
    examples: [
      { label: "Random", build: () => ({ array: randomArray(11, -9, 20), k: randomInt(2, 4) }) },
      { label: "Decreasing", build: () => ({ array: [9, 8, 7, 6, 5, 4], k: 3 }) },
      { label: "Increasing", build: () => ({ array: [1, 2, 3, 4, 5, 6], k: 3 }) },
    ],
    validate(raw) {
      const errors = validateIntegerArray(raw?.array, LIMITS);
      if (!Number.isInteger(raw?.k)) errors.push("Window size k must be a whole number.");
      else if (errors.length === 0 && (raw.k < 1 || raw.k > raw.array.length)) {
        errors.push(`Window size k must be between 1 and the array length (${raw.array.length}).`);
      }
      return errors.length ? { ok: false, errors } : { ok: true, value: { array: [...raw.array], k: raw.k } };
    },
  },
  describeInput: ({ array, k }) =>
    `Find the maximum of every window of ${k} consecutive values in [${array.join(", ")}]. The deque keeps indices of values that could still become a maximum.`,
  createInitialState: ({ array }) => ({
    items: makeItems(array),
    window: null,
    panels: panels(array, [], []),
  }),

  run({ array, k }, tracer) {
    const deque = [];
    const maxima = [];

    for (let i = 0; i < array.length; i += 1) {
      while (deque.length > 0) {
        const back = deque[deque.length - 1];
        tracer.count("comparisons");
        const useless = array[back] <= array[i];
        tracer.emit({
          type: "compare",
          line: "pop-back",
          explanation: useless
            ? `Compare the back of the deque, A[${back}] = ${array[back]}, with the new A[${i}] = ${array[i]}. ${array[back]} ≤ ${array[i]} and it is older, so it can never be a window maximum again: remove it.`
            : `Compare the back of the deque, A[${back}] = ${array[back]}, with the new A[${i}] = ${array[i]}: ${array[back]} is larger, so it stays.`,
          focus: { comparing: [back, i], pointers: { i }, panel: panelFocus("deque", [`d${back}`], useless ? "move" : "compare") },
          variables: { i, back, "A[back]": array[back], "A[i]": array[i] },
        });
        if (!useless) break;
        deque.pop();
        tracer.count("pops");
        tracer.emit({
          type: "pop-back",
          line: "pop-back",
          explanation: `Removed index ${back} from the back of the deque.`,
          patch: { panels: panels(array, deque, maxima) },
          focus: { swapping: [], pointers: { i } },
          variables: { i, "deque size": deque.length },
        });
      }

      deque.push(i);
      tracer.count("pushes");
      tracer.emit({
        type: "push",
        line: "push",
        explanation: `Add index ${i} (value ${array[i]}) to the back of the deque.`,
        patch: { panels: panels(array, deque, maxima) },
        focus: { moving: [i], pointers: { i }, panel: panelFocus("deque", [`d${i}`], "move") },
        variables: { i, "deque size": deque.length },
      });

      if (deque[0] <= i - k) {
        const front = deque.shift();
        tracer.count("pops");
        tracer.emit({
          type: "expire",
          line: "expire",
          explanation: `Index ${front} is no longer inside the window (it starts at ${i - k + 1}), so remove it from the front.`,
          patch: { panels: panels(array, deque, maxima) },
          focus: { pointers: { i } },
          variables: { i, expired: front, "deque size": deque.length },
        });
      }

      if (i >= k - 1) {
        const best = array[deque[0]];
        maxima.push(best);
        tracer.emit({
          type: "report",
          line: "report",
          explanation: `The window ${i - k + 1}–${i} is complete. Its maximum is the front of the deque: A[${deque[0]}] = ${best}.`,
          patch: {
            window: { from: i - k + 1, to: i, label: `max = ${best}` },
            panels: panels(array, deque, maxima),
          },
          focus: { active: [deque[0]], pointers: { i }, panel: panelFocus("maxima", [`m${maxima.length - 1}`], "done") },
          variables: { window: `${i - k + 1}–${i}`, max: best },
        });
      }
    }

    tracer.emit({
      type: "complete",
      line: "done",
      explanation: `Done: the window maxima are [${maxima.join(", ")}].`,
      patch: { window: null },
    });
    return maxima;
  },
};
