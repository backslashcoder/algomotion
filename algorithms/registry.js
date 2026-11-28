import { bubbleSort } from "./sorting/bubble-sort";
import { insertionSort } from "./sorting/insertion-sort";
import { mergeSort } from "./sorting/merge-sort";
import { binarySearch } from "./searching/binary-search";
import { bfs } from "./graphs/bfs";
import { dfs } from "./graphs/dfs";
import { dijkstra } from "./graphs/dijkstra";
import { topologicalSort } from "./graphs/topological-sort";
import { unionFind } from "./graphs/union-find";
import { quickSort } from "./sorting/quick-sort";
import { lowerBound } from "./searching/lower-bound";
import { twoSumSorted } from "./arrays/two-sum-sorted";
import { removeDuplicates } from "./arrays/remove-duplicates";
import { dutchNationalFlag } from "./arrays/dutch-national-flag";
import { fixedWindow } from "./arrays/fixed-window";
import { variableWindow } from "./arrays/variable-window";
import { kadane } from "./arrays/kadane";
import { mergeIntervals } from "./arrays/merge-intervals";
import { twoSumHashMap } from "./structures/two-sum-hash-map";
import { subarraySumEqualsK } from "./structures/subarray-sum-equals-k";
import { nextGreaterElement } from "./structures/next-greater-element";
import { validParentheses } from "./structures/valid-parentheses";
import { slidingWindowMaximum } from "./structures/sliding-window-maximum";
import { rotateArray } from "./structures/rotate-array";
import { productExceptSelf } from "./structures/product-except-self";
import { bstInsert } from "./trees/bst-insert";
import { bstSearch } from "./trees/bst-search";
import { bstDelete } from "./trees/bst-delete";
import { treeTraversals } from "./trees/tree-traversals";
import { levelOrder } from "./trees/level-order";
import { heapInsert } from "./trees/heap-insert";
import { heapExtract } from "./trees/heap-extract";
import { heapSort } from "./trees/heap-sort";
import { fibonacciRecursion, fibonacciMemoization } from "./recursion/fibonacci";
import { nQueens } from "./recursion/n-queens";
import { knapsack } from "./dp/knapsack";
import { lcs } from "./dp/lcs";
import { editDistance } from "./dp/edit-distance";

/**
 * The internal algorithm registry. To add an algorithm: create its definition
 * module and append it to this list (see docs/adding-an-algorithm.md).
 */
const DEFINITIONS = [
  bubbleSort,
  insertionSort,
  mergeSort,
  quickSort,
  binarySearch,
  lowerBound,
  twoSumSorted,
  removeDuplicates,
  dutchNationalFlag,
  fixedWindow,
  variableWindow,
  kadane,
  mergeIntervals,
  rotateArray,
  productExceptSelf,
  twoSumHashMap,
  subarraySumEqualsK,
  validParentheses,
  nextGreaterElement,
  slidingWindowMaximum,
  bstInsert,
  bstSearch,
  bstDelete,
  treeTraversals,
  levelOrder,
  heapInsert,
  heapExtract,
  heapSort,
  fibonacciRecursion,
  fibonacciMemoization,
  nQueens,
  knapsack,
  lcs,
  editDistance,
  bfs,
  dfs,
  dijkstra,
  topologicalSort,
  unionFind,
];

export const CATEGORIES = Object.freeze({
  sorting: { id: "sorting", label: "Sorting", blurb: "Arrange data into order." },
  searching: { id: "searching", label: "Searching", blurb: "Locate items efficiently." },
  graphs: { id: "graphs", label: "Graphs", blurb: "Traverse and explore networks." },
  arrays: { id: "arrays", label: "Arrays & patterns", blurb: "Classic array techniques." },
  trees: { id: "trees", label: "Trees & heaps", blurb: "Binary search trees, traversals and heaps." },
  recursion: { id: "recursion", label: "Recursion & backtracking", blurb: "Call trees, call stacks and backtracking search." },
  "dynamic-programming": { id: "dynamic-programming", label: "Dynamic programming", blurb: "Reuse subproblem results with tables and memo." },
  "data-structures": { id: "data-structures", label: "Stacks, queues & hashing", blurb: "Stacks, deques and hash maps in action." },
});

/** Problem-solving technique tags (definition.technique). */
export const TECHNIQUES = Object.freeze({
  "two-pointers": "Two pointers",
  "sliding-window": "Sliding window",
  "dynamic-scan": "Scan / DP",
  "divide-and-conquer": "Divide & conquer",
  "binary-search": "Binary search",
  incremental: "Incremental",
  intervals: "Intervals",
  hashing: "Hashing",
  "tree-traversal": "Trees",
  heap: "Heap",
  recursion: "Recursion",
  memoization: "Memoization",
  "dynamic-programming": "Dynamic programming",
  backtracking: "Backtracking",
  stack: "Stack / deque",
  "graph-traversal": "Graph traversal",
  "shortest-path": "Shortest path",
  "topological-sort": "Topological sort",
  "union-find": "Union-Find",
});

export const DIFFICULTIES = Object.freeze([
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advanced", label: "Advanced" },
]);

const bySlug = new Map();
for (const def of DEFINITIONS) {
  if (bySlug.has(def.slug)) throw new Error(`Duplicate algorithm slug: ${def.slug}`);
  bySlug.set(def.slug, def);
}

export function listAlgorithms() {
  return DEFINITIONS;
}

export function getAlgorithm(slug) {
  return bySlug.get(slug) ?? null;
}

export function listSlugs() {
  return DEFINITIONS.map((d) => d.slug);
}

export function getRelatedAlgorithms(slug, limit = 3) {
  const current = bySlug.get(slug);
  if (!current) return [];
  return DEFINITIONS.filter(
    (d) => d.slug !== slug && d.category === current.category,
  ).slice(0, limit);
}
