import { randomArray, validateIntegerArray } from "../shared/array-input";
import { siftUp } from "../shared/heap";
import { rowPanel } from "../shared/panels";

const LIMITS = { minLength: 1, maxLength: 12, minValue: -99, maxValue: 999 };

const pending = (values) =>
  rowPanel("pending", "Values still to insert", values.map((v, i) => ({ id: `p${i}`, label: String(v) })), { empty: "all inserted", wide: true });

export const heapInsert = {
  id: "heap-insert",
  slug: "heap-insert",
  name: "Max-Heap Insert (Sift Up)",
  category: "trees",
  technique: "heap",
  difficulty: "intermediate",
  keywords: ["heap", "max heap", "priority queue", "sift up", "bubble up", "insert", "binary heap"],
  shortDescription:
    "Builds a max-heap by inserting values at the end and sifting each one up until its parent is larger.",
  problem:
    "Maintain a binary max-heap, a complete binary tree stored in an array where every parent is at least as large as its children, while inserting new values.",
  whenToUse:
    "Priority queues: schedulers, “top k” problems, Dijkstra, event simulation. A heap gives O(1) access to the maximum and O(log n) insert and remove without keeping everything sorted.",
  complexity: {
    time: { best: "O(1)", average: "O(1) amortised", worst: "O(log n)" },
    space: "O(n)",
  },
  visualization: {
    type: "tree",
    config: {
      mode: "heap",
      emptyText: "The heap is empty",
      legend: [
        { role: "compare", label: "Comparing", color: "compare", dashed: true },
        { role: "swap", label: "Swapping", color: "move" },
        { role: "active", label: "Current", color: "active" },
      ],
    },
  },
  inputEditor: "number-array",
  pseudocode: [
    { id: "proc", text: "procedure insert(heap, x)", indent: 0 },
    { id: "append", text: "append x at the end of the array", indent: 1 },
    { id: "while", text: "while i > 0 and heap[parent(i)] < heap[i]", indent: 1 },
    { id: "swap", text: "swap(heap[i], heap[parent(i)]); i ← parent(i)", indent: 2 },
  ],
  metrics: [
    { key: "comparisons", label: "Comparisons", description: "Child-versus-parent comparisons." },
    { key: "swaps", label: "Swaps", description: "Exchanges of a child with its parent." },
    { key: "inserts", label: "Inserts", description: "Values added to the heap." },
  ],
  input: {
    defaultValue: { array: [12, 40, 25, 8, 55, 31, 47, 19] },
    limits: LIMITS,
    examples: [
      { label: "Random", build: () => ({ array: randomArray(9, 1, 99) }) },
      { label: "Increasing (worst case)", build: () => ({ array: [1, 2, 3, 4, 5, 6, 7, 8] }) },
      { label: "Decreasing (best case)", build: () => ({ array: [8, 7, 6, 5, 4, 3, 2, 1] }) },
    ],
    validate(raw) {
      const errors = validateIntegerArray(raw?.array, LIMITS);
      return errors.length ? { ok: false, errors } : { ok: true, value: { array: [...raw.array] } };
    },
  },
  describeInput: ({ array }) =>
    `Insert [${array.join(", ")}] into an empty max-heap, one value at a time. Each new value goes at the end and is sifted up to its correct place.`,
  createInitialState: ({ array }) => ({ heap: [], sorted: [], panels: [pending(array)] }),

  run({ array }, tracer) {
    const heap = [];
    const ctx = { tracer, heap, lines: { compare: "while", swap: "swap" } };

    array.forEach((value, index) => {
      heap.push({ id: `h${index}`, value });
      tracer.count("inserts");
      const i = heap.length - 1;
      tracer.emit({
        type: "append",
        line: "append",
        explanation:
          i === 0
            ? `Insert ${value}: the heap is empty, so it becomes the root.`
            : `Insert ${value}: place it at the end of the array (index ${i}), the next free spot of the complete tree. It may now be larger than its parent.`,
        patch: { heap: heap.map((e) => ({ ...e })), panels: [pending(array.slice(index + 1))] },
        focus: { active: [i], pointers: { i } },
        variables: { value, size: heap.length },
      });
      siftUp(ctx, i);
    });

    tracer.emit({
      type: "complete",
      line: "while",
      explanation: `Done: the heap array is [${heap.map((e) => e.value).join(", ")}]. The largest value, ${Math.max(...array)}, is at the root.`,
    });
    return heap.map((e) => e.value);
  },
};
