/** Lightweight interview metadata (safe to import from client components). */
export const TOPICS = Object.freeze({
  sorting: { id: "sorting", label: "Sorting", blurb: "Comparison sorts, stability, partitioning and merging." },
  searching: { id: "searching", label: "Binary search", blurb: "Searching sorted data and binary search on the answer." },
  "two-pointers": { id: "two-pointers", label: "Two pointers & arrays", blurb: "In-place array tricks and pointer techniques." },
  "sliding-window": { id: "sliding-window", label: "Sliding window & prefix sums", blurb: "Windows, running sums and one-pass scans." },
  graphs: { id: "graphs", label: "Graphs & BFS", blurb: "Grids, trees and implicit graphs explored breadth-first." },
  "trees-heaps": { id: "trees-heaps", label: "Trees & heaps", blurb: "Binary trees, BSTs, priority queues and heap-based patterns." },
  "dynamic-programming": { id: "dynamic-programming", label: "Recursion & DP", blurb: "Memoization, tabulation, knapsack-style and string DP, plus backtracking." },
  "stacks-hashing": { id: "stacks-hashing", label: "Stacks & hashing", blurb: "Stacks, monotonic stacks, hash sets and hash maps." },
  "graph-algorithms": { id: "graph-algorithms", label: "Graph algorithms", blurb: "DFS, Dijkstra, topological order and Union-Find." },
});

export const QUESTION_DIFFICULTIES = Object.freeze([
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
]);

export const QUESTION_KINDS = Object.freeze([
  { id: "coding", label: "Coding" },
  { id: "concept", label: "Concept" },
]);
