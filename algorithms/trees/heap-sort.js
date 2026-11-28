import { ARRAY_LIMITS, makeItems, randomArray, validateIntegerArray } from "../shared/array-input";
import { siftDown } from "../shared/heap";
import { rowPanel } from "../shared/panels";

const LIMITS = { ...ARRAY_LIMITS, minLength: 1, maxLength: 12 };

const phasePanel = (phase) =>
  rowPanel(
    "phase",
    "Phase",
    [
      { id: "ph0", label: "1 · build max-heap", tone: phase === 0 ? "active" : phase > 0 ? "done" : undefined },
      { id: "ph1", label: "2 · extract the maximum n times", tone: phase === 1 ? "active" : phase > 1 ? "done" : undefined },
    ],
    { wide: true },
  );

export const heapSort = {
  id: "heap-sort",
  slug: "heap-sort",
  name: "Heap Sort",
  category: "sorting",
  technique: "heap",
  difficulty: "intermediate",
  keywords: ["sort", "heap", "heapify", "in-place", "priority queue", "sift down", "not stable"],
  shortDescription:
    "Sorts in place by turning the array into a max-heap, then repeatedly swapping the maximum to the end.",
  problem:
    "Sort an array in O(n log n) time using O(1) extra space by treating it as a binary max-heap.",
  whenToUse:
    "When you need guaranteed O(n log n) time without extra memory (unlike merge sort) and no bad worst case (unlike quick sort). It is not stable and has poor cache behaviour, so it is rarely the fastest in practice; introsort uses it as a fallback.",
  complexity: {
    time: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)" },
    space: "O(1)",
  },
  visualization: {
    type: "tree",
    config: {
      mode: "heap",
      legend: [
        { role: "compare", label: "Comparing", color: "compare", dashed: true },
        { role: "swap", label: "Swapping", color: "move" },
        { role: "sorted", label: "Sorted (final position)", color: "done" },
      ],
    },
  },
  inputEditor: "number-array",
  pseudocode: [
    { id: "proc", text: "procedure heapSort(A)", indent: 0 },
    { id: "build", text: "for i ← ⌊n/2⌋ − 1 down to 0: siftDown(i, n)", indent: 1 },
    { id: "loop", text: "for end ← n − 1 down to 1", indent: 1 },
    { id: "swap-root", text: "swap(A[0], A[end]); heap size ← end", indent: 2 },
    { id: "compare", text: "siftDown(0, end): compare with the larger child", indent: 2 },
    { id: "swap", text: "swap with the larger child if it is bigger", indent: 3 },
    { id: "done", text: "return A", indent: 1 },
  ],
  metrics: [
    { key: "comparisons", label: "Comparisons", description: "Value comparisons while sifting down." },
    { key: "swaps", label: "Swaps", description: "Exchanges, including moving the maximum to the end." },
  ],
  input: {
    defaultValue: { array: [12, 40, 25, 8, 55, 31, 47, 19] },
    limits: LIMITS,
    examples: [
      { label: "Random", build: () => ({ array: randomArray(10, 1, 99) }) },
      { label: "Already sorted", build: () => ({ array: [1, 2, 3, 4, 5, 6, 7, 8] }) },
      { label: "Reversed", build: () => ({ array: [8, 7, 6, 5, 4, 3, 2, 1] }) },
    ],
    validate(raw) {
      const errors = validateIntegerArray(raw?.array, LIMITS);
      return errors.length ? { ok: false, errors } : { ok: true, value: { array: [...raw.array] } };
    },
  },
  describeInput: ({ array }) =>
    `Sort [${array.join(", ")}] with heap sort: first rearrange the array into a max-heap, then repeatedly move the maximum to the end.`,
  createInitialState: ({ array }) => ({
    heap: makeItems(array),
    heapSize: array.length,
    sorted: [],
    panels: [phasePanel(-1)],
  }),

  run({ array }, tracer) {
    const heap = makeItems(array);
    const n = heap.length;
    let size = n;
    const sortedIndices = () => Array.from({ length: n - size }, (_, i) => size + i);
    const ctx = {
      tracer,
      heap,
      lines: { compare: "compare", swap: "swap" },
      patch: () => ({ heapSize: size, sorted: sortedIndices() }),
    };

    tracer.emit({
      type: "phase-1",
      line: "build",
      explanation: `Phase 1: turn the array into a max-heap. Start at the last parent (index ${Math.floor(n / 2) - 1}) and sift each parent down, working back to the root.`,
      patch: { panels: [phasePanel(0)] },
    });
    for (let i = Math.floor(n / 2) - 1; i >= 0; i -= 1) {
      tracer.emit({
        type: "heapify-node",
        line: "build",
        explanation: `Sift down index ${i} (${heap[i].value}).`,
        focus: { active: [i], pointers: { i } },
        variables: { i },
      });
      siftDown(ctx, i, size);
    }
    tracer.emit({
      type: "heap-ready",
      line: "build",
      explanation: `The array is now a max-heap: the largest value, ${heap[0].value}, is at the root.`,
      patch: { panels: [phasePanel(1)] },
      focus: { active: [0] },
    });

    for (let end = n - 1; end >= 1; end -= 1) {
      [heap[0], heap[end]] = [heap[end], heap[0]];
      size = end;
      tracer.count("swaps");
      tracer.emit({
        type: "swap-root",
        line: "swap-root",
        explanation: `Swap the root (the maximum, ${heap[end].value}) with the last heap element. ${heap[end].value} is now in its final sorted position at index ${end}; the heap shrinks to ${size} element${size === 1 ? "" : "s"}.`,
        patch: { heap: heap.map((e) => ({ ...e })), heapSize: size, sorted: sortedIndices() },
        focus: { swapping: [0, end], pointers: { i: 0 } },
        variables: { end, "heap size": size },
      });
      if (size > 1) siftDown(ctx, 0, size);
    }

    tracer.emit({
      type: "complete",
      line: "done",
      explanation: `Sorted: [${heap.map((e) => e.value).join(", ")}].`,
      patch: { heap: heap.map((e) => ({ ...e })), heapSize: 0, sorted: Array.from({ length: n }, (_, i) => i), panels: [phasePanel(2)] },
    });
    return heap.map((e) => e.value);
  },
};
