import { makeItems, randomArray, validateIntegerArray } from "../shared/array-input";
import { panelFocus, rowPanel, stackPanel } from "../shared/panels";

const LIMITS = { minLength: 1, maxLength: 14, minValue: -99, maxValue: 999 };

function panels(array, stack, result) {
  return [
    stackPanel(
      "stack",
      "Stack of indices still waiting for a greater value",
      stack.map((index) => ({ id: `s${index}`, label: String(array[index]), sub: `i=${index}` })),
      { empty: "empty" },
    ),
    rowPanel(
      "result",
      "Next greater element",
      result.map((value, i) => ({
        id: `r${i}`,
        label: value === undefined ? "?" : String(value),
        tone: value === undefined ? undefined : value === -1 ? "move" : "done",
      })),
    ),
  ];
}

export const nextGreaterElement = {
  id: "next-greater-element",
  slug: "next-greater-element",
  name: "Next Greater Element (Monotonic Stack)",
  category: "data-structures",
  technique: "stack",
  difficulty: "intermediate",
  keywords: ["monotonic stack", "stack", "next greater", "daily temperatures", "stock span", "nearest larger"],
  shortDescription:
    "For every element, finds the next larger value to its right in one pass using a monotonic stack.",
  problem:
    "For each element of an array, find the first element to its right that is strictly greater. If there is none, the answer is −1.",
  whenToUse:
    "“Next / previous greater or smaller” questions: daily temperatures, stock span, largest rectangle in a histogram. The stack keeps only the elements that are still waiting for an answer, in decreasing order, so every element is pushed and popped once.",
  complexity: {
    time: { best: "O(n)", average: "O(n)", worst: "O(n)" },
    space: "O(n)",
  },
  visualization: {
    type: "array",
    config: { mode: "cells", legend: ["compare", "sorted"], sortedLabel: "Answered" },
  },
  inputEditor: "number-array",
  pseudocode: [
    { id: "proc", text: "procedure nextGreater(A)", indent: 0 },
    { id: "init", text: "stack ← []; result ← [−1, …, −1]", indent: 1 },
    { id: "for", text: "for i ← 0 to n − 1", indent: 1 },
    { id: "while", text: "while stack not empty and A[top] < A[i]", indent: 2 },
    { id: "pop", text: "result[pop()] ← A[i]", indent: 3 },
    { id: "push", text: "push(i)", indent: 2 },
    { id: "done", text: "return result", indent: 1 },
  ],
  metrics: [
    { key: "comparisons", label: "Comparisons", description: "Times A[top] was compared with the current element." },
    { key: "pushes", label: "Pushes", description: "Indices pushed onto the stack." },
    { key: "pops", label: "Pops", description: "Indices popped from the stack." },
  ],
  input: {
    defaultValue: { array: [4, 5, 2, 25, 7, 8, 3] },
    limits: LIMITS,
    examples: [
      { label: "Random", build: () => ({ array: randomArray(10, 1, 30) }) },
      { label: "Decreasing", build: () => ({ array: [9, 7, 5, 3, 1] }) },
      { label: "Increasing", build: () => ({ array: [1, 3, 5, 7, 9] }) },
    ],
    validate(raw) {
      const errors = validateIntegerArray(raw?.array, LIMITS);
      return errors.length ? { ok: false, errors } : { ok: true, value: { array: [...raw.array] } };
    },
  },
  describeInput: ({ array }) =>
    `Find the next greater element for each value in [${array.join(", ")}]. The stack holds indices whose answer has not been found yet.`,
  createInitialState: ({ array }) => ({
    items: makeItems(array),
    sorted: [],
    panels: panels(array, [], new Array(array.length).fill(undefined)),
  }),

  run({ array }, tracer) {
    const n = array.length;
    const stack = [];
    const result = new Array(n).fill(undefined);
    const answered = [];

    for (let i = 0; i < n; i += 1) {
      while (stack.length > 0) {
        const top = stack[stack.length - 1];
        tracer.count("comparisons");
        const greater = array[top] < array[i];
        tracer.emit({
          type: "compare",
          line: "while",
          explanation: greater
            ? `Compare the top of the stack, A[${top}] = ${array[top]}, with A[${i}] = ${array[i]}: ${array[i]} is greater, so ${array[i]} is the answer for index ${top}.`
            : `Compare the top of the stack, A[${top}] = ${array[top]}, with A[${i}] = ${array[i]}: ${array[i]} is not greater, so the top keeps waiting.`,
          focus: { comparing: [top, i], pointers: { i }, panel: panelFocus("stack", [`s${top}`], greater ? "done" : "compare") },
          variables: { i, top, "A[top]": array[top], "A[i]": array[i] },
        });
        if (!greater) break;
        stack.pop();
        result[top] = array[i];
        answered.push(top);
        tracer.count("pops");
        tracer.emit({
          type: "resolve",
          line: "pop",
          explanation: `Pop index ${top} and record result[${top}] = ${array[i]}.`,
          patch: { sorted: [...answered], panels: panels(array, stack, result) },
          focus: { moving: [top], pointers: { i }, panel: panelFocus("result", [`r${top}`], "done") },
          variables: { i, popped: top, "result[popped]": array[i] },
        });
      }
      stack.push(i);
      tracer.count("pushes");
      tracer.emit({
        type: "push",
        line: "push",
        explanation: `Push index ${i} (value ${array[i]}): it is now waiting for a greater value to its right.`,
        patch: { panels: panels(array, stack, result) },
        focus: { active: [i], pointers: { i }, panel: panelFocus("stack", [`s${i}`], "move") },
        variables: { i, "stack size": stack.length },
      });
    }

    for (const index of stack) {
      result[index] = -1;
    }
    tracer.emit({
      type: "complete",
      line: "done",
      explanation:
        stack.length === 0
          ? `Done: every element found a greater value. Result: [${result.join(", ")}].`
          : `Done: the ${stack.length} index${stack.length === 1 ? "" : "es"} left on the stack have no greater element to their right, so they get −1. Result: [${result.join(", ")}].`,
      patch: { panels: panels(array, [], result), sorted: Array.from({ length: n }, (_, i) => i) },
      variables: {},
    });
    return result;
  },
};
