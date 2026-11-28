import { makeItems, randomArray, validateIntegerArray } from "../shared/array-input";
import { panelFocus, rowPanel } from "../shared/panels";

const LIMITS = { minLength: 2, maxLength: 10, minValue: -9, maxValue: 9 };

const outPanel = (out, title) =>
  rowPanel(
    "out",
    title,
    out.map((value, i) => ({ id: `o${i}`, label: value === undefined ? "?" : String(value) })),
    { wide: true },
  );

export const productExceptSelf = {
  id: "product-except-self",
  slug: "product-except-self",
  name: "Product of Array Except Self",
  category: "arrays",
  technique: "dynamic-scan",
  difficulty: "intermediate",
  keywords: ["prefix product", "suffix product", "no division", "two passes", "array"],
  shortDescription:
    "For each position, the product of all the other elements, using a prefix pass and a suffix pass instead of division.",
  problem:
    "Given an array of integers, return an array where each element is the product of all the other elements, without using division.",
  whenToUse:
    "“Everything except me” aggregates (also works with sums, gcds, minima). Combining a running prefix from the left with a running suffix from the right gives each answer in O(1) extra work and handles zeros naturally.",
  complexity: {
    time: { best: "O(n)", average: "O(n)", worst: "O(n)" },
    space: "O(1) extra (the output array is not counted)",
  },
  visualization: {
    type: "array",
    config: { mode: "cells", legend: ["active", "compare", "sorted"], legendLabels: { active: "Current element" }, sortedLabel: "Result complete" },
  },
  inputEditor: "number-array",
  pseudocode: [
    { id: "proc", text: "procedure productExceptSelf(A)", indent: 0 },
    { id: "init", text: "out ← [1, …, 1]; prefix ← 1", indent: 1 },
    { id: "left", text: "for i ← 0 to n − 1: out[i] ← prefix; prefix ← prefix · A[i]", indent: 1 },
    { id: "right-init", text: "suffix ← 1", indent: 1 },
    { id: "right", text: "for i ← n − 1 down to 0: out[i] ← out[i] · suffix; suffix ← suffix · A[i]", indent: 1 },
    { id: "done", text: "return out", indent: 1 },
  ],
  metrics: [
    { key: "multiplications", label: "Multiplications", description: "Multiplications performed across both passes." },
    { key: "passes", label: "Passes", description: "Passes over the array (2 when finished)." },
  ],
  input: {
    defaultValue: { array: [1, 2, 3, 4] },
    limits: LIMITS,
    note: "Small values keep the products readable.",
    examples: [
      { label: "Random", build: () => ({ array: randomArray(6, 1, 6) }) },
      { label: "With a zero", build: () => ({ array: [3, 0, 2, 4] }) },
      { label: "Negatives", build: () => ({ array: [-1, 2, -3, 4] }) },
    ],
    validate(raw) {
      const errors = validateIntegerArray(raw?.array, LIMITS);
      return errors.length ? { ok: false, errors } : { ok: true, value: { array: [...raw.array] } };
    },
  },
  describeInput: ({ array }) =>
    `For each element of [${array.join(", ")}], compute the product of all the others. Pass 1 stores the product of everything to the left; pass 2 multiplies in everything to the right.`,
  createInitialState: ({ array }) => ({
    items: makeItems(array),
    sorted: [],
    panels: [outPanel(new Array(array.length).fill(undefined), "Result (out)")],
  }),

  run({ array }, tracer) {
    const n = array.length;
    const out = new Array(n).fill(undefined);
    let prefix = 1;
    tracer.setMetric("passes", 1);

    for (let i = 0; i < n; i += 1) {
      out[i] = prefix;
      const before = prefix;
      prefix *= array[i];
      tracer.count("multiplications");
      tracer.emit({
        type: "prefix",
        line: "left",
        explanation: `Pass 1: out[${i}] = product of everything left of index ${i} = ${before}. Then include A[${i}] = ${array[i]}: the prefix becomes ${prefix}.`,
        patch: { panels: [outPanel(out, "Result (out): left products")] },
        focus: { active: [i], pointers: { i }, panel: panelFocus("out", [`o${i}`], "move") },
        variables: { i, prefix, "out[i]": before },
      });
    }

    tracer.setMetric("passes", 2);
    let suffix = 1;
    const done = [];
    for (let i = n - 1; i >= 0; i -= 1) {
      const left = out[i];
      out[i] = left * suffix;
      const before = suffix;
      suffix *= array[i];
      tracer.count("multiplications", 2);
      done.push(i);
      tracer.emit({
        type: "suffix",
        line: "right",
        explanation: `Pass 2: out[${i}] = (left product ${left}) × (right product ${before}) = ${out[i]}. Then include A[${i}] = ${array[i]}: the suffix becomes ${suffix}.`,
        patch: { sorted: [...done], panels: [outPanel(out, "Result (out): left × right")] },
        focus: { active: [i], pointers: { i }, panel: panelFocus("out", [`o${i}`], "done") },
        variables: { i, suffix, "out[i]": out[i] },
      });
    }

    tracer.emit({
      type: "complete",
      line: "done",
      explanation: `Done: [${out.join(", ")}]. No division was needed, and zeros are handled automatically.`,
    });
    return out.map((v) => v + 0); // normalise -0
  },
};
