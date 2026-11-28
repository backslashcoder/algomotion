import { randomArray, validateIntegerArray } from "../shared/array-input";
import { siftDown } from "../shared/heap";
import { listPanel } from "../shared/panels";

const LIMITS = { minLength: 2, maxLength: 12, minValue: -99, maxValue: 999 };

const outputPanel = (values) =>
  listPanel("output", "Extracted so far (largest first)", values.map((v, i) => ({ id: `x${i}`, label: String(v), tone: "done" })), {
    empty: "nothing extracted yet",
    wide: true,
  });

/** Build the starting max-heap silently by repeated insertion. */
export function buildMaxHeap(array) {
  const heap = [];
  array.forEach((value, index) => {
    heap.push({ id: `h${index}`, value });
    let i = heap.length - 1;
    while (i > 0 && heap[(i - 1) >> 1].value < heap[i].value) {
      const p = (i - 1) >> 1;
      [heap[i], heap[p]] = [heap[p], heap[i]];
      i = p;
    }
  });
  return heap;
}

export const heapExtract = {
  id: "heap-extract",
  slug: "heap-extract-max",
  name: "Max-Heap Extract (Sift Down)",
  category: "trees",
  technique: "heap",
  difficulty: "intermediate",
  keywords: ["heap", "extract max", "pop", "priority queue", "sift down", "heapify", "remove root"],
  shortDescription:
    "Removes the largest value from a max-heap: move the last element to the root, then sift it down.",
  problem:
    "Remove and return the maximum of a binary max-heap while keeping the heap valid.",
  whenToUse:
    "Whenever you repeatedly need “the best item so far”: task schedulers, merging sorted streams, top-k selection. Extracting costs O(log n) because only one root-to-leaf path is touched.",
  complexity: {
    time: { best: "O(1)", average: "O(log n)", worst: "O(log n)" },
    space: "O(1)",
  },
  visualization: {
    type: "tree",
    config: {
      mode: "heap",
      legend: [
        { role: "compare", label: "Comparing", color: "compare", dashed: true },
        { role: "swap", label: "Swapping", color: "move" },
        { role: "sorted", label: "Extracted", color: "done" },
      ],
    },
  },
  inputEditor: "fields",
  pseudocode: [
    { id: "proc", text: "procedure extractMax(heap)", indent: 0 },
    { id: "take", text: "max ← heap[0]", indent: 1 },
    { id: "move", text: "heap[0] ← heap[last]; shrink the heap by one", indent: 1 },
    { id: "compare", text: "while a child of i is larger than heap[i]", indent: 1 },
    { id: "swap", text: "swap(heap[i], larger child); i ← that child", indent: 2 },
    { id: "return", text: "return max", indent: 1 },
  ],
  metrics: [
    { key: "comparisons", label: "Comparisons", description: "Comparisons between siblings and between a parent and its larger child." },
    { key: "swaps", label: "Swaps", description: "Exchanges while sifting down." },
    { key: "extractions", label: "Extractions", description: "Maximum values removed so far." },
  ],
  input: {
    defaultValue: { array: [12, 40, 25, 8, 55, 31, 47, 19], count: 3 },
    limits: LIMITS,
    fields: [
      { key: "array", kind: "int-list", label: "Values (the heap is built from them first)", placeholder: "12, 40, 25, 8, 55", help: `${LIMITS.minLength}–${LIMITS.maxLength} whole numbers from ${LIMITS.minValue} to ${LIMITS.maxValue}.` },
      { key: "count", kind: "int", label: "How many maximums to extract", placeholder: "3" },
    ],
    examples: [
      { label: "Random", build: () => ({ array: randomArray(9, 1, 99), count: 3 }) },
      { label: "Extract everything", build: () => ({ array: [5, 3, 8, 1, 9, 2], count: 6 }) },
    ],
    validate(raw) {
      const errors = validateIntegerArray(raw?.array, LIMITS);
      if (!Number.isInteger(raw?.count)) errors.push("The number of extractions must be a whole number.");
      else if (errors.length === 0 && (raw.count < 1 || raw.count > raw.array.length)) {
        errors.push(`Extract between 1 and ${raw.array.length} values.`);
      }
      return errors.length
        ? { ok: false, errors }
        : { ok: true, value: { array: [...raw.array], count: raw.count } };
    },
  },
  describeInput: ({ array, count }) =>
    `A max-heap is built from [${array.join(", ")}]. We will extract the largest value ${count} time${count === 1 ? "" : "s"}, restoring the heap after each removal.`,
  createInitialState: ({ array }) => ({
    heap: buildMaxHeap(array),
    heapSize: array.length,
    sorted: [],
    panels: [outputPanel([])],
  }),

  run({ array, count }, tracer) {
    const heap = buildMaxHeap(array);
    let size = heap.length;
    const out = [];
    const extractedIndices = () => Array.from({ length: heap.length - size }, (_, i) => size + i);
    const ctx = {
      tracer,
      heap,
      lines: { compare: "compare", swap: "swap" },
      patch: () => ({ heapSize: size, sorted: extractedIndices() }),
    };

    for (let round = 0; round < count; round += 1) {
      const max = heap[0].value;
      out.push(max);
      tracer.count("extractions");
      tracer.emit({
        type: "take-max",
        line: "take",
        explanation: `Extraction ${round + 1}: the maximum is always the root, ${max}. Save it.`,
        patch: { panels: [outputPanel(out)] },
        focus: { active: [0], pointers: { root: 0 } },
        variables: { max },
      });

      const last = size - 1;
      [heap[0], heap[last]] = [heap[last], heap[0]];
      size -= 1;
      tracer.emit({
        type: "move-last",
        line: "move",
        explanation:
          last === 0
            ? `${max} was the only element: the heap is now empty.`
            : `Swap the root with the last element (${heap[0].value}) and shrink the heap by one. ${max} leaves the heap; ${heap[0].value} sits at the root and probably violates the heap property.`,
        patch: { heap: heap.map((e) => ({ ...e })), heapSize: size, sorted: extractedIndices(), panels: [outputPanel(out)] },
        focus: { swapping: [0, last], pointers: { i: 0 } },
        variables: { size },
      });
      if (size > 1) siftDown(ctx, 0, size);
    }

    tracer.emit({
      type: "complete",
      line: "return",
      explanation: `Done: extracted ${out.join(", ")}. ${size} value${size === 1 ? "" : "s"} remain in the heap.`,
    });
    return { extracted: out, remaining: heap.slice(0, size).map((e) => e.value) };
  },
};

