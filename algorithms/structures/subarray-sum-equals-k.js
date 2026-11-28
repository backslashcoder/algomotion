import { makeItems, randomArray, validateIntegerArray } from "../shared/array-input";
import { listPanel, mapPanel, panelFocus, rowPanel } from "../shared/panels";

const LIMITS = { minLength: 1, maxLength: 12, minValue: -9, maxValue: 9 };

function panels({ counts, prefixes, matches }) {
  return [
    mapPanel(
      "counts",
      "Hash map: prefix sum → times seen",
      [...counts].map(([sum, count]) => ({ id: `p${sum}`, label: String(sum), sub: `×${count}` })),
    ),
    rowPanel(
      "prefix",
      "Prefix sums so far (empty prefix = 0)",
      prefixes.map((sum, i) => ({ id: `r${i}`, label: String(sum) })),
    ),
    listPanel(
      "matches",
      "Subarrays that sum to k",
      matches.map((m, i) => ({ id: `m${i}`, label: m, tone: "done" })),
      { empty: "none yet", wide: true },
    ),
  ];
}

export const subarraySumEqualsK = {
  id: "subarray-sum-equals-k",
  slug: "subarray-sum-equals-k",
  name: "Subarray Sum Equals K",
  category: "data-structures",
  technique: "hashing",
  difficulty: "intermediate",
  keywords: ["prefix sum", "hash map", "subarray", "running sum", "negative numbers", "count"],
  shortDescription:
    "Counts the contiguous subarrays whose sum is k using running prefix sums and a hash map, even with negative numbers.",
  problem:
    "Given an integer array (it may contain negatives and zeros) and an integer k, count the contiguous subarrays whose elements add up to k.",
  whenToUse:
    "Whenever a sliding window is not applicable because values can be negative. A subarray (j, i] sums to k exactly when prefix[i] − prefix[j] = k, so for each new prefix you only need to know how many earlier prefixes equal prefix[i] − k.",
  complexity: {
    time: { best: "O(n)", average: "O(n)", worst: "O(n)" },
    space: "O(n)",
  },
  visualization: {
    type: "array",
    config: { mode: "cells", legend: ["window", "compare"], legendLabels: { window: "Latest matching subarray" } },
  },
  inputEditor: "array-param",
  pseudocode: [
    { id: "proc", text: "procedure countSubarrays(A, k)", indent: 0 },
    { id: "init", text: "counts ← {0: 1}; sum ← 0; answer ← 0", indent: 1 },
    { id: "for", text: "for i ← 0 to n − 1", indent: 1 },
    { id: "add", text: "sum ← sum + A[i]", indent: 2 },
    { id: "lookup", text: "answer ← answer + counts[sum − k]", indent: 2 },
    { id: "record", text: "counts[sum] ← counts[sum] + 1", indent: 2 },
    { id: "done", text: "return answer", indent: 1 },
  ],
  metrics: [
    { key: "lookups", label: "Map lookups", description: "Times counts[sum − k] was read." },
    { key: "matches", label: "Subarrays found", description: "Subarrays with sum k found so far." },
  ],
  input: {
    defaultValue: { array: [3, 4, 7, 2, -3, 1, 4, 2], k: 7 },
    limits: LIMITS,
    param: { key: "k", label: "Target sum k", help: "Any whole number." },
    examples: [
      { label: "Random", build: () => ({ array: randomArray(10, -4, 6), k: 5 }) },
      { label: "Zeros & negatives", build: () => ({ array: [1, -1, 0, 1, -1], k: 0 }) },
      { label: "No match", build: () => ({ array: [1, 2, 3, 4], k: 100 }) },
    ],
    validate(raw) {
      const errors = validateIntegerArray(raw?.array, LIMITS);
      if (!Number.isInteger(raw?.k)) errors.push("k must be a whole number.");
      return errors.length
        ? { ok: false, errors }
        : { ok: true, value: { array: [...raw.array], k: raw.k } };
    },
  },
  describeInput: ({ array, k }) =>
    `Count the contiguous subarrays of [${array.join(", ")}] that sum to ${k}. We keep a running prefix sum and a map of how often each prefix sum has occurred.`,
  createInitialState: ({ array }) => ({
    items: makeItems(array),
    window: null,
    panels: panels({ counts: new Map([[0, 1]]), prefixes: [0], matches: [] }),
  }),

  run({ array, k }, tracer) {
    const counts = new Map([[0, 1]]);
    const endsAt = new Map([[0, [-1]]]); // prefix sum -> indices where it was reached (-1 = empty prefix)
    const prefixes = [0];
    const matches = [];
    let sum = 0;
    let answer = 0;

    for (let i = 0; i < array.length; i += 1) {
      sum += array[i];
      prefixes.push(sum);
      tracer.emit({
        type: "add",
        line: "add",
        explanation: `Add A[${i}] = ${array[i]} to the running sum: the prefix sum is now ${sum}.`,
        patch: { panels: panels({ counts, prefixes, matches }) },
        focus: { moving: [i], pointers: { i }, panel: panelFocus("prefix", [`r${prefixes.length - 1}`], "move") },
        variables: { i, "A[i]": array[i], sum, answer },
      });

      const need = sum - k;
      const starts = endsAt.get(need) ?? [];
      tracer.count("lookups");
      if (starts.length > 0) {
        answer += starts.length;
        tracer.count("matches", starts.length);
        for (const j of starts) matches.push(`[${j + 1}..${i}]`);
        const first = starts[0] + 1;
        tracer.emit({
          type: "match",
          line: "lookup",
          explanation: `Look up ${sum} − ${k} = ${need}: it was a prefix sum ${starts.length} time${starts.length === 1 ? "" : "s"} before, so ${starts.length} subarray${starts.length === 1 ? "" : "s"} ending at index ${i} sum${starts.length === 1 ? "s" : ""} to ${k}.`,
          patch: {
            window: { from: first, to: i, label: `sum = ${k}` },
            panels: panels({ counts, prefixes, matches }),
          },
          focus: { comparing: [i], pointers: { i }, panel: panelFocus("counts", [`p${need}`], "done") },
          variables: { i, sum, need, found: starts.length, answer },
        });
      } else {
        tracer.emit({
          type: "miss",
          line: "lookup",
          explanation: `Look up ${sum} − ${k} = ${need}: that prefix sum has not occurred, so no subarray ending at index ${i} sums to ${k}.`,
          patch: { window: null },
          focus: { comparing: [i], pointers: { i } },
          variables: { i, sum, need, answer },
        });
      }

      counts.set(sum, (counts.get(sum) ?? 0) + 1);
      endsAt.set(sum, [...(endsAt.get(sum) ?? []), i]);
      tracer.emit({
        type: "record",
        line: "record",
        explanation: `Record the prefix sum ${sum} in the map (seen ${counts.get(sum)} time${counts.get(sum) === 1 ? "" : "s"}).`,
        patch: { panels: panels({ counts, prefixes, matches }) },
        focus: { pointers: { i }, panel: panelFocus("counts", [`p${sum}`], "move") },
        variables: { i, sum, answer },
      });
    }

    tracer.emit({
      type: "complete",
      line: "done",
      explanation: `Done: ${answer} subarray${answer === 1 ? "" : "s"} sum${answer === 1 ? "s" : ""} to ${k}.`,
      patch: { window: null },
      variables: { answer },
    });
    return answer;
  },
};
