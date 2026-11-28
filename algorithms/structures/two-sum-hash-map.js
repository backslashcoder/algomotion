import { makeItems, randomArray, randomInt, validateIntegerArray } from "../shared/array-input";
import { mapPanel, panelFocus } from "../shared/panels";

const LIMITS = { minLength: 2, maxLength: 14, minValue: -99, maxValue: 999 };

const seenPanel = (seen) =>
  mapPanel(
    "seen",
    "Hash map: value → index",
    [...seen].map(([value, index]) => ({ id: `k${value}`, label: String(value), sub: `index ${index}` })),
    { empty: "empty so far", wide: true },
  );

export const twoSumHashMap = {
  id: "two-sum-hash-map",
  slug: "two-sum-hash-map",
  name: "Two Sum (Hash Map)",
  category: "data-structures",
  technique: "hashing",
  difficulty: "beginner",
  keywords: ["hash map", "hash table", "complement", "lookup", "unsorted", "pair", "dictionary"],
  shortDescription:
    "Finds two numbers that add up to a target in one pass, remembering what it has seen in a hash map.",
  problem:
    "Given an array of integers (in any order) and a target, return the indices of two different elements whose values add up to the target, or report that none exist.",
  whenToUse:
    "When the data is unsorted and you can afford O(n) extra memory. A hash map turns “have I seen the number I need?” into an O(1) lookup, replacing the O(n²) pair check. If the array is already sorted, two pointers needs no extra memory.",
  complexity: {
    time: { best: "O(1)", average: "O(n)", worst: "O(n)" },
    space: "O(n)",
  },
  visualization: {
    type: "array",
    config: {
      mode: "cells",
      legend: ["compare", "found"],
      legendLabels: { compare: "Current value", found: "Pair found" },
    },
  },
  inputEditor: "array-param",
  pseudocode: [
    { id: "proc", text: "procedure twoSum(A, target)", indent: 0 },
    { id: "init", text: "seen ← empty map (value → index)", indent: 1 },
    { id: "for", text: "for i ← 0 to n − 1", indent: 1 },
    { id: "need", text: "need ← target − A[i]", indent: 2 },
    { id: "lookup", text: "if need is in seen: return (seen[need], i)", indent: 2 },
    { id: "store", text: "seen[A[i]] ← i", indent: 2 },
    { id: "none", text: "return no pair", indent: 1 },
  ],
  metrics: [
    { key: "lookups", label: "Map lookups", description: "Times the map was asked whether the needed complement is present." },
    { key: "inserts", label: "Map inserts", description: "Values stored in the map." },
  ],
  input: {
    defaultValue: { array: [8, 3, 11, 2, 7, 15, 6], target: 9 },
    limits: LIMITS,
    param: { key: "target", label: "Target sum", help: "Any whole number." },
    examples: [
      {
        label: "Random (pair exists)",
        build() {
          const array = randomArray(10, 1, 40);
          const i = randomInt(0, array.length - 2);
          const j = randomInt(i + 1, array.length - 1);
          return { array, target: array[i] + array[j] };
        },
      },
      { label: "No pair", build: () => ({ array: randomArray(9, 1, 20), target: 500 }) },
      { label: "Duplicates", build: () => ({ array: [3, 1, 3, 4], target: 6 }) },
    ],
    validate(raw) {
      const errors = validateIntegerArray(raw?.array, LIMITS);
      if (!Number.isInteger(raw?.target)) errors.push("Target must be a whole number.");
      return errors.length
        ? { ok: false, errors }
        : { ok: true, value: { array: [...raw.array], target: raw.target } };
    },
  },
  describeInput: ({ array, target }) =>
    `Find two elements of [${array.join(", ")}] that add up to ${target}. For each value we ask the hash map whether its complement has already been seen.`,
  createInitialState: ({ array }) => ({
    items: makeItems(array),
    found: null,
    panels: [seenPanel(new Map())],
  }),

  run({ array, target }, tracer) {
    const seen = new Map();
    for (let i = 0; i < array.length; i += 1) {
      const need = target - array[i];
      tracer.count("lookups");
      const hit = seen.has(need);
      tracer.emit({
        type: "lookup",
        line: hit ? "lookup" : "need",
        explanation: hit
          ? `A[${i}] = ${array[i]}, so we need ${need} (${target} − ${array[i]}). The map has ${need} at index ${seen.get(need)}: pair found!`
          : `A[${i}] = ${array[i]}, so we need ${need} (${target} − ${array[i]}). It is not in the map yet.`,
        focus: {
          comparing: [i],
          pointers: { i },
          ...(hit ? { panel: panelFocus("seen", [`k${need}`], "done") } : {}),
        },
        variables: { i, "A[i]": array[i], need, "map size": seen.size },
      });

      if (hit) {
        const j = seen.get(need);
        tracer.emit({
          type: "found",
          line: "lookup",
          explanation: `${array[j]} (index ${j}) + ${array[i]} (index ${i}) = ${target}.`,
          patch: { found: [j, i] },
          focus: { found: [j, i], panel: panelFocus("seen", [`k${need}`], "done") },
          variables: { j, i },
        });
        tracer.emit({
          type: "complete",
          line: "lookup",
          explanation: `Done after ${i + 1} element${i === 0 ? "" : "s"}: the answer is indices (${j}, ${i}).`,
          focus: { found: [j, i] },
        });
        return [j, i];
      }

      seen.set(array[i], i);
      tracer.count("inserts");
      tracer.emit({
        type: "store",
        line: "store",
        explanation: `Remember ${array[i]} → index ${i} for later elements to find.`,
        patch: { panels: [seenPanel(seen)] },
        focus: { pointers: { i }, panel: panelFocus("seen", [`k${array[i]}`], "move") },
        variables: { i, "map size": seen.size },
      });
    }

    tracer.emit({
      type: "complete",
      line: "none",
      explanation: `Every element was checked and no two values add up to ${target}.`,
    });
    return null;
  },
};
