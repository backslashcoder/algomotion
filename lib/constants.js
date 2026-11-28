export const SITE = Object.freeze({
  name: "AlgoMotion",
  tagline: "See how algorithms think.",
  description:
    "An interactive laboratory for understanding algorithms: step through real executions, inspect every variable, and experiment with your own input.",
});

export const NAV_LINKS = Object.freeze([
  { href: "/algorithms", label: "Algorithms" },
  { href: "/interview", label: "Interview prep" },
  { href: "/about", label: "About", hideOnMobile: true },
]);

/** Badge colours per difficulty (semantic, not decorative). */
export const DIFFICULTY_STYLES = Object.freeze({
  beginner: "border-viz-done/40 bg-viz-done/10 text-viz-done",
  intermediate: "border-viz-compare/40 bg-viz-compare/10 text-viz-compare",
  advanced: "border-viz-move/40 bg-viz-move/10 text-viz-move",
});

/** Badge colours per interview-question difficulty. */
export const QUESTION_DIFFICULTY_STYLES = Object.freeze({
  easy: "border-viz-done/40 bg-viz-done/10 text-viz-done",
  medium: "border-viz-active/40 bg-viz-active/10 text-viz-active",
  hard: "border-viz-move/40 bg-viz-move/10 text-viz-move",
});

/** Algorithms linked from the footer (the full catalogue lives at /algorithms). */
export const FOOTER_ALGORITHMS = Object.freeze([
  "bubble-sort",
  "merge-sort",
  "quick-sort",
  "binary-search",
  "breadth-first-search",
  "dijkstra",
  "bst-insert",
  "knapsack-01",
]);

/** Algorithm families shown on the landing page; `planned` ones are not built yet. */
export const FAMILIES = Object.freeze([
  { id: "sorting", label: "Sorting", planned: false },
  { id: "searching", label: "Searching", planned: false },
  { id: "arrays", label: "Array patterns", planned: false },
  { id: "data-structures", label: "Stacks, queues & hashing", planned: false },
  { id: "trees", label: "Trees & heaps", planned: false },
  { id: "graphs", label: "Graphs", planned: false },
  { id: "recursion", label: "Recursion & backtracking", planned: false },
  { id: "dp", label: "Dynamic programming", planned: false },
  { id: "greedy", label: "Greedy algorithms", planned: true },
  { id: "strings", label: "String matching", planned: true },
]);
