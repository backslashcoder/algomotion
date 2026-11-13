/** Lightweight interview metadata (safe to import from client components). */
export const TOPICS = Object.freeze({
  sorting: { id: "sorting", label: "Sorting", blurb: "Comparison sorts, stability, partitioning and merging." },
  searching: { id: "searching", label: "Binary search", blurb: "Searching sorted data and binary search on the answer." },
  "two-pointers": { id: "two-pointers", label: "Two pointers & arrays", blurb: "In-place array tricks and pointer techniques." },
  "sliding-window": { id: "sliding-window", label: "Sliding window & prefix sums", blurb: "Windows, running sums and one-pass scans." },
  graphs: { id: "graphs", label: "Graphs & BFS", blurb: "Grids, trees and implicit graphs explored breadth-first." },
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
