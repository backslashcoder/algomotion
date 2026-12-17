/**
 * Study paths: ordered plans over the interview bank.
 * Plain data (client-safe). Every slug must exist in the bank; tests/interview/paths.test.js checks it.
 * Each day lists a few questions, easy to harder, with a one-line focus. Time estimates are rough guides.
 */
export const STUDY_PATHS = Object.freeze([
  {
    id: "one-week",
    title: "One-week crash course",
    blurb: "One session a day (about 60 to 90 minutes) across every topic, easiest first. Good for a quick refresh before interviews.",
    days: [
      { title: "Sorting fundamentals", focus: "Know the trade-offs cold: stability, worst cases, and when each sort wins.", questions: ["simple-sorts-compare", "sort-stability", "quicksort-vs-mergesort", "merge-sorted-array"] },
      { title: "Binary search", focus: "Get the loop and boundaries right once; then everything is a variation.", questions: ["binary-search-classic", "search-insert-position", "first-last-position"] },
      { title: "Binary search on rotated and on answers", focus: "Decide which half is sorted, and search over the answer instead of the array.", questions: ["search-rotated-sorted-array", "find-minimum-rotated", "koko-eating-bananas"] },
      { title: "Two pointers", focus: "Converging and same-direction pointers on sorted or in-place data.", questions: ["two-sum-ii-sorted", "remove-duplicates-sorted", "move-zeroes", "container-with-most-water"] },
      { title: "Sliding window", focus: "Fixed and variable windows; maintain a running state instead of recomputing.", questions: ["maximum-average-subarray", "best-time-buy-sell-stock", "minimum-size-subarray-sum", "longest-substring-without-repeating"] },
      { title: "Prefix sums and one-pass scans", focus: "Running totals, Kadane, and hash maps keyed by prefix.", questions: ["maximum-subarray", "subarray-sum-equals-k", "product-except-self"] },
      { title: "Graphs and BFS", focus: "Flood fill, multi-source BFS, and shortest paths in unweighted graphs.", questions: ["number-of-islands", "binary-tree-level-order", "rotting-oranges", "course-schedule"] },
    ],
  },
  {
    id: "sorting",
    title: "Sorting",
    blurb: "From the concept questions interviewers open with to partition and merge problems.",
    days: [
      { title: "Concepts", focus: "Complexity, stability and why O(n log n) is a floor.", questions: ["simple-sorts-compare", "sort-stability", "sort-nearly-sorted", "comparison-sort-lower-bound"] },
      { title: "Quick sort and merge sort", focus: "Partitioning, pivots and divide and conquer.", questions: ["quicksort-vs-mergesort", "avoid-quicksort-worst-case", "merge-sorted-array", "squares-of-sorted-array"] },
      { title: "Applying sorts", focus: "Sort first, then a simple scan solves it.", questions: ["sort-colors", "kth-largest-element", "merge-intervals", "count-inversions"] },
    ],
  },
  {
    id: "binary-search",
    title: "Binary search",
    blurb: "The classic template, boundary variants, rotated arrays and searching on the answer.",
    days: [
      { title: "The template", focus: "Invariants and off-by-one safety.", questions: ["binary-search-classic", "search-insert-position", "first-bad-version", "sqrt-x"] },
      { title: "Boundaries and rotation", focus: "Leftmost and rightmost bounds; which half is sorted.", questions: ["first-last-position", "search-rotated-sorted-array", "find-minimum-rotated", "find-peak-element"] },
      { title: "Search on the answer", focus: "Binary search over a feasible range, and the hard classic.", questions: ["koko-eating-bananas", "median-two-sorted-arrays"] },
    ],
  },
  {
    id: "two-pointers",
    title: "Two pointers and arrays",
    blurb: "In-place edits and pointer tricks on arrays and strings.",
    days: [
      { title: "In-place edits", focus: "Read and write pointers.", questions: ["remove-duplicates-sorted", "remove-element", "move-zeroes", "valid-palindrome"] },
      { title: "Pairs and triples", focus: "Sorted two-sum and its relatives.", questions: ["two-sum-hash-map", "two-sum-ii-sorted", "three-sum", "container-with-most-water"] },
      { title: "Harder pointer problems", focus: "Rotation and water trapping.", questions: ["rotate-array", "trapping-rain-water"] },
    ],
  },
  {
    id: "sliding-window",
    title: "Sliding window and prefix sums",
    blurb: "Windows that grow and shrink, and running sums that answer range questions.",
    days: [
      { title: "Fixed windows and scans", focus: "Slide a constant-size window; track a running best.", questions: ["maximum-average-subarray", "best-time-buy-sell-stock", "maximum-subarray"] },
      { title: "Variable windows", focus: "Expand until valid, shrink while valid.", questions: ["minimum-size-subarray-sum", "longest-substring-without-repeating", "longest-repeating-character-replacement", "permutation-in-string"] },
      { title: "Prefix sums and the monotonic deque", focus: "Hash prefix sums, products, and window maximum.", questions: ["subarray-sum-equals-k", "product-except-self", "sliding-window-maximum"] },
    ],
  },
  {
    id: "graphs-bfs",
    title: "Graphs and BFS",
    blurb: "Grids, level order, shortest paths and cycle or bipartite checks.",
    days: [
      { title: "Grids and trees", focus: "Flood fill and level-order traversal.", questions: ["number-of-islands", "binary-tree-level-order", "rotting-oranges"] },
      { title: "Shortest paths", focus: "BFS distance on grids and word graphs.", questions: ["shortest-path-binary-matrix", "zero-one-matrix", "word-ladder"] },
      { title: "Structure checks", focus: "Dependencies, cycles and two-colouring.", questions: ["course-schedule", "is-graph-bipartite"] },
    ],
  },
  {
    id: "trees-heaps",
    title: "Trees and heaps",
    blurb: "Traversals, BST properties and the heap patterns behind top-k and streaming problems.",
    days: [
      { title: "Tree basics", focus: "Traversals and recursion on subtrees.", questions: ["binary-tree-inorder", "maximum-depth-binary-tree", "unbalanced-bst"] },
      { title: "Binary search trees", focus: "Use the ordering invariant to prune work.", questions: ["validate-binary-search-tree", "lowest-common-ancestor-bst", "kth-smallest-in-bst"] },
      { title: "Heaps and priority queues", focus: "Top-k, merging and the two-heap trick.", questions: ["heap-basics", "top-k-frequent-elements", "merge-k-sorted-lists", "running-median"] },
    ],
  },
  {
    id: "dynamic-programming",
    title: "Recursion and dynamic programming",
    blurb: "From Fibonacci to knapsack, string DP and backtracking.",
    days: [
      { title: "Thinking in states", focus: "Overlapping subproblems and the take-or-skip choice.", questions: ["memoization-vs-tabulation", "climbing-stairs", "house-robber", "unique-paths"] },
      { title: "Knapsack family", focus: "Coin-style and subset-style tables.", questions: ["coin-change", "partition-equal-subset-sum", "longest-increasing-subsequence"] },
      { title: "Strings and backtracking", focus: "Two-string tables and constrained search.", questions: ["longest-common-subsequence", "edit-distance", "n-queens-count"] },
    ],
  },
  {
    id: "stacks-hashing",
    title: "Stacks and hashing",
    blurb: "Bracket matching, monotonic stacks and hash-based lookups.",
    days: [
      { title: "Stacks", focus: "Last in, first out in expressions and nesting.", questions: ["valid-parentheses", "evaluate-reverse-polish-notation"] },
      { title: "Monotonic stacks", focus: "Nearest greater or smaller element in one pass.", questions: ["monotonic-stack-when", "daily-temperatures", "largest-rectangle-histogram"] },
      { title: "Hash sets and maps", focus: "Constant-time membership and counting.", questions: ["contains-duplicate", "valid-anagram", "longest-consecutive-sequence"] },
    ],
  },
  {
    id: "graph-algorithms",
    title: "Graph algorithms",
    blurb: "DFS, Union-Find, shortest paths and dependency ordering.",
    days: [
      { title: "DFS and reachability", focus: "Dive, mark visited, backtrack.", questions: ["dfs-or-bfs", "find-if-path-exists", "max-area-of-island"] },
      { title: "Union-Find", focus: "Merge sets and detect cycles.", questions: ["number-of-provinces", "number-of-connected-components", "redundant-connection"] },
      { title: "Weighted graphs and ordering", focus: "Dijkstra and topological levels.", questions: ["dijkstra-negative-edges", "network-delay-time", "parallel-courses"] },
    ],
  },
]);

export const getStudyPath = (id) => STUDY_PATHS.find((p) => p.id === id);
export const pathQuestionSlugs = (path) => path.days.flatMap((d) => d.questions);
