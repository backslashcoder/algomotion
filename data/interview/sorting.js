/** Interview questions: sorting (6 concept + 6 coding). See data/interview/index.js for the schema. */
export const sortingQuestions = [
  {
    slug: "simple-sorts-compare",
    title: "Bubble, Insertion or Selection sort: which would you pick, and when?",
    kind: "concept",
    topic: "sorting",
    difficulty: "easy",
    pattern: "Quadratic sorts",
    summary: "Compare the three O(n²) sorts and say when each is actually reasonable.",
    answer: {
      short:
        "All three are O(n²) in the worst case, so for large inputs none of them. For small or nearly sorted data pick insertion sort: it is adaptive (O(n) when nearly sorted), stable, in place and online. Selection sort is only attractive when writes are very expensive, and bubble sort is mainly a teaching tool.",
      points: [
        "Insertion sort: best O(n), worst O(n²), stable, in place. Cost is O(n + inversions), so nearly sorted data is nearly free. Hybrid library sorts (Timsort, introsort) use it for tiny sub-arrays.",
        "Bubble sort: O(n²) comparisons and swaps in the worst case. With an early-exit flag it is O(n) on sorted input, but it does many more swaps than insertion sort, so it is rarely the right choice.",
        "Selection sort: always O(n²) comparisons, but at most n − 1 swaps, which matters when a write is expensive (for example flash memory). It is not stable and not adaptive.",
        "Rule of thumb: tiny or almost sorted → insertion; everything else → an O(n log n) sort.",
      ],
    },
    followUps: [
      "Why do production sorts switch to insertion sort for sub-arrays of roughly 10–20 elements?",
      "Make selection sort stable. What does it cost?",
    ],
    visualize: [
      { slug: "insertion-sort", note: "Choose “Already sorted” and watch the comparison count stay at n − 1." },
      { slug: "bubble-sort", note: "Compare its swap count with insertion sort on the same reversed input." },
    ],
  },
  {
    slug: "sort-stability",
    title: "What does it mean for a sort to be stable, and which sorts are?",
    kind: "concept",
    topic: "sorting",
    difficulty: "easy",
    pattern: "Stability",
    summary: "Define stability, why multi-key sorting depends on it, and classify the common algorithms.",
    answer: {
      short:
        "A sort is stable if elements with equal keys keep their original relative order. It matters whenever you sort by one key after another, for example by department and then by name.",
      points: [
        "Stable: insertion sort, bubble sort, merge sort (when ties take the left element first), counting sort, Timsort.",
        "Not stable (in their usual form): quick sort, heap sort, selection sort.",
        "Why it matters: sorting records by name and then (stably) by department keeps the names ordered inside each department. An unstable sort can scramble that.",
        "Any sort can be made stable by sorting (key, originalIndex) pairs, at the cost of O(n) extra space.",
        "In merge sort, stability comes from one detail: on a tie take from the left half (use ≤, not <).",
      ],
    },
    followUps: [
      "Why is the swap in quick sort's partition the thing that breaks stability?",
      "Is JavaScript's Array.prototype.sort stable? (Yes, since ES2019.)",
    ],
    visualize: [
      { slug: "merge-sort", note: "In the compare step, ties go to the left element, which keeps the order stable." },
      { slug: "quick-sort", note: "Watch the partition swaps move equal elements past each other." },
    ],
  },
  {
    slug: "quicksort-vs-mergesort",
    title: "Why is Quick Sort often faster than Merge Sort in practice despite its O(n²) worst case?",
    kind: "concept",
    topic: "sorting",
    difficulty: "medium",
    pattern: "Constant factors",
    summary: "Explain the gap between asymptotic bounds and real-world speed.",
    answer: {
      short:
        "Both are O(n log n) on average, but quick sort has a smaller constant: it sorts in place with sequential, cache-friendly access and does fewer data moves, while merge sort copies through an O(n) buffer. The O(n²) worst case is easy to avoid with good pivot choice.",
      points: [
        "Memory: quick sort uses O(log n) extra stack space; merge sort needs an O(n) auxiliary array.",
        "Cache: the partition scans the array linearly from both ends, which is friendly to CPU caches and prefetching.",
        "Moves: quick sort swaps only elements that are out of place; merge sort copies every element at every level.",
        "Worst case: random or median-of-three pivots make O(n²) vanishingly unlikely; introsort falls back to heap sort if recursion gets too deep.",
        "Merge sort still wins when you need stability, guaranteed O(n log n), linked lists, or external (on-disk) sorting.",
      ],
    },
    followUps: [
      "Which is easier to parallelise, and why?",
      "How does Timsort combine the strengths of both?",
    ],
    visualize: [
      { slug: "quick-sort", note: "In-place partitioning: no buffer row, just swaps." },
      { slug: "merge-sort", note: "Notice the merge buffer row that quick sort does not need." },
    ],
  },
  {
    slug: "avoid-quicksort-worst-case",
    title: "How do you avoid Quick Sort's worst case?",
    kind: "concept",
    topic: "sorting",
    difficulty: "medium",
    pattern: "Pivot selection",
    summary: "Describe pivot strategies and the guarantees each gives.",
    answer: {
      short:
        "The worst case happens when every partition is lopsided, for example always picking the last element of an already sorted array. Choose the pivot randomly or by median-of-three, use three-way partitioning for many duplicates, and fall back to heap sort if the recursion depth grows too large (introsort).",
      points: [
        "Random pivot: expected O(n log n) for every input, so no adversarial input exists.",
        "Median-of-three (first, middle, last): fixes sorted and reverse-sorted inputs cheaply.",
        "Three-way (Dutch-flag) partitioning: elements equal to the pivot are grouped, so arrays with many duplicates become fast.",
        "Recurse into the smaller side first and loop on the larger side to bound stack depth by O(log n).",
        "Introsort: switch to heap sort at depth 2·log₂ n to guarantee O(n log n) worst case.",
      ],
    },
    followUps: [
      "What happens to Lomuto partitioning when all elements are equal?",
      "How would you pick a pivot for data that is arriving as a stream?",
    ],
    visualize: [
      { slug: "quick-sort", note: "Apply a sorted array: with the last element as pivot, comparisons reach n(n−1)/2." },
      { slug: "dutch-national-flag", note: "The three-way partition used to handle duplicates." },
    ],
  },
  {
    slug: "sort-nearly-sorted",
    title: "Which sorting algorithm is best for nearly sorted data?",
    kind: "concept",
    topic: "sorting",
    difficulty: "easy",
    pattern: "Adaptive sorting",
    summary: "Explain adaptivity and why insertion sort (and Timsort) shine on almost-sorted input.",
    answer: {
      short:
        "Insertion sort. Its running time is O(n + k), where k is the number of inversions, so an almost sorted array is sorted in close to linear time. Timsort generalises the idea by detecting existing sorted runs and merging them.",
      points: [
        "An inversion is a pair that is out of order; a sorted array has 0, a reversed array has n(n−1)/2.",
        "Insertion sort does one shift per inversion plus about n comparisons, which is why it is adaptive.",
        "Bubble sort with an early-exit flag is also O(n) on sorted data, but it needs many passes if one element is far from home.",
        "If only a few elements are displaced far away, a heap of size k (k-sorted arrays) gives O(n log k).",
      ],
    },
    followUps: [
      "How does the answer change if each element is at most k positions from its sorted position?",
      "What does Timsort do when it finds a descending run?",
    ],
    visualize: [
      { slug: "insertion-sort", note: "Use the “Already sorted” preset, then swap two neighbours and compare the shift counts." },
    ],
  },
  {
    slug: "comparison-sort-lower-bound",
    title: "Why can't a comparison sort beat O(n log n)?",
    kind: "concept",
    topic: "sorting",
    difficulty: "hard",
    pattern: "Decision tree argument",
    summary: "Prove the Ω(n log n) lower bound and name the ways around it.",
    answer: {
      short:
        "A comparison sort can be modelled as a binary decision tree whose leaves are the n! possible orderings. A binary tree with n! leaves has height at least log₂(n!) = Θ(n log n), so some input needs that many comparisons.",
      points: [
        "Each comparison has two outcomes, so after h comparisons you can distinguish at most 2^h orderings.",
        "You must distinguish all n! orderings, so 2^h ≥ n! and h ≥ log₂(n!).",
        "By Stirling's approximation log₂(n!) ≈ n log₂ n − 1.44n, which is Θ(n log n).",
        "Merge sort and heap sort are therefore asymptotically optimal comparison sorts.",
        "The bound only applies to comparison sorts. Counting, radix and bucket sort use the structure of the keys to reach O(n + k) or O(d·(n + k)).",
      ],
    },
    followUps: [
      "Why does the bound not apply to counting sort?",
      "What is the lower bound for merging two sorted lists of length n?",
    ],
    visualize: [
      { slug: "merge-sort", note: "Merge sort's comparison count stays close to n·log₂ n for every input." },
    ],
  },
  {
    slug: "sort-colors",
    title: "Sort Colors",
    kind: "coding",
    topic: "sorting",
    difficulty: "medium",
    pattern: "Three-way partition (Dutch national flag)",
    summary: "Sort an array of 0s, 1s and 2s in place, in one pass.",
    statement:
      "Given an array nums with n elements that are 0, 1 or 2, sort it in place so that equal values are adjacent in the order 0, 1, 2. Do it in one pass and O(1) extra space, without using a library sort.",
    examples: [
      { input: "nums = [2,0,2,1,1,0]", output: "[0,0,1,1,2,2]" },
      { input: "nums = [2,0,1]", output: "[0,1,2]" },
    ],
    hints: [
      "Counting zeros, ones and twos works but needs two passes. Can you place each element where it belongs as you go?",
      "Keep three zones: 0s at the front, 2s at the back, and an unknown region in the middle.",
      "Use three pointers low, mid, high. When you swap an element from the high end into mid, you have not looked at it yet, so do not advance mid.",
    ],
    approach: [
      "Maintain low (next slot for a 0), mid (current element) and high (next slot for a 2, from the right).",
      "If nums[mid] is 0, swap it with nums[low], then advance low and mid. If it is 1, just advance mid. If it is 2, swap with nums[high] and shrink high (but leave mid: the swapped-in value is unexamined).",
      "Each element is inspected at most once, so the algorithm is a single O(n) pass using O(1) space.",
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    pitfalls: [
      "Advancing mid after swapping with high skips an unexamined element.",
      "Using mid < high instead of mid <= high leaves the last unknown element unprocessed.",
    ],
    followUps: ["Generalise to k distinct values.", "How does this help Quick Sort with many duplicate keys?"],
    visualize: [{ slug: "dutch-national-flag", input: "array", note: "Watch low, mid and high carve the array into zones." }],
    solution: {
      code: `function solve(nums) {
  let low = 0, mid = 0, high = nums.length - 1;
  while (mid <= high) {
    if (nums[mid] === 0) {
      [nums[low], nums[mid]] = [nums[mid], nums[low]];
      low++; mid++;
    } else if (nums[mid] === 1) {
      mid++;
    } else {
      [nums[mid], nums[high]] = [nums[high], nums[mid]];
      high--;                 // do not advance mid: the swapped-in value is unexamined
    }
  }
  return nums;
}`,
      tests: [
        { args: [[2, 0, 2, 1, 1, 0]], expected: [0, 0, 1, 1, 2, 2] },
        { args: [[2, 0, 1]], expected: [0, 1, 2] },
        { args: [[0]], expected: [0] },
        { args: [[1, 1, 1]], expected: [1, 1, 1] },
        { args: [[2, 2, 0, 0]], expected: [0, 0, 2, 2] },
        { args: [[]], expected: [] },
      ],
    },
  },
  {
    slug: "merge-sorted-array",
    title: "Merge Sorted Array",
    kind: "coding",
    topic: "sorting",
    difficulty: "easy",
    pattern: "Merge from the back",
    summary: "Merge two sorted arrays into the first one, in place.",
    statement:
      "You are given nums1 of length m + n whose first m elements are sorted and whose last n elements are 0 placeholders, and a sorted array nums2 of length n. Merge nums2 into nums1 in place so that nums1 is sorted.",
    examples: [
      { input: "nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3", output: "[1,2,2,3,5,6]" },
      { input: "nums1 = [0], m = 0, nums2 = [1], n = 1", output: "[1]" },
    ],
    hints: [
      "Merging from the front overwrites values of nums1 that you still need.",
      "Which end of nums1 is guaranteed to be free space?",
      "Fill the array from the back, always placing the larger of the two current tails.",
    ],
    approach: [
      "Use three pointers: i at the last real element of nums1, j at the last element of nums2, k at the last slot of nums1.",
      "Place the larger of nums1[i] and nums2[j] at k and move that pointer and k left.",
      "When nums1 runs out, copy the rest of nums2. If nums2 runs out, the remaining nums1 elements are already in place.",
    ],
    complexity: { time: "O(m + n)", space: "O(1)" },
    pitfalls: ["Forgetting to copy the leftover nums2 elements when i reaches −1."],
    followUps: ["What changes if the arrays are linked lists?", "How would you merge k sorted arrays?"],
    visualize: [{ slug: "merge-sort", note: "The same merge step, with a separate buffer instead of in-place back-filling." }],
    solution: {
      code: `function solve(nums1, m, nums2, n) {
  let i = m - 1, j = n - 1, k = m + n - 1;
  while (j >= 0) {
    if (i >= 0 && nums1[i] > nums2[j]) nums1[k--] = nums1[i--];
    else nums1[k--] = nums2[j--];
  }
  return nums1;
}`,
      tests: [
        { args: [[1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3], expected: [1, 2, 2, 3, 5, 6] },
        { args: [[1], 1, [], 0], expected: [1] },
        { args: [[0], 0, [1], 1], expected: [1] },
        { args: [[4, 5, 6, 0, 0, 0], 3, [1, 2, 3], 3], expected: [1, 2, 3, 4, 5, 6] },
        { args: [[2, 0], 1, [1], 1], expected: [1, 2] },
      ],
    },
  },
  {
    slug: "kth-largest-element",
    title: "Kth Largest Element in an Array",
    kind: "coding",
    topic: "sorting",
    difficulty: "medium",
    pattern: "Quickselect",
    summary: "Find the kth largest value without fully sorting.",
    statement:
      "Given an integer array nums and an integer k, return the kth largest element in sorted order (not the kth distinct element). Can you solve it in O(n) average time?",
    examples: [
      { input: "nums = [3,2,1,5,6,4], k = 2", output: "5" },
      { input: "nums = [3,2,3,1,2,4,5,5,6], k = 4", output: "4" },
    ],
    hints: [
      "Sorting works in O(n log n). Do you need the whole order, or just one position?",
      "After a partition the pivot is in its final sorted position. Compare that position with the one you want.",
      "The kth largest is the element at index n − k in ascending order. Recurse (loop) into only the side that contains it.",
    ],
    approach: [
      "Partition the array around a pivot (choose it randomly to avoid the worst case).",
      "If the pivot lands at index n − k you are done; if it lands to the left, search the right part; otherwise search the left part.",
      "Each step discards part of the array, giving O(n) expected time. A min-heap of size k is the O(n log k) alternative, good for streams.",
    ],
    complexity: { time: "O(n) average, O(n²) worst case", space: "O(1) extra (O(n) for the copy here)" },
    pitfalls: [
      "Off-by-one: kth largest is index n − k, not k.",
      "Lomuto partitioning degrades to O(n²) when all values are equal; use three-way partitioning for heavy duplicates.",
    ],
    followUps: ["Solve it with a heap and compare.", "How would you find the median of a stream?"],
    visualize: [{ slug: "quick-sort", input: "array", note: "One partition step is exactly what quickselect repeats, on one side only." }],
    solution: {
      code: `function solve(nums, k) {
  const a = nums.slice();
  const target = a.length - k;          // index of the answer in ascending order
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const p = lo + Math.floor(Math.random() * (hi - lo + 1));
    [a[p], a[hi]] = [a[hi], a[p]];      // random pivot to the end
    const pivot = a[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) {
      if (a[j] < pivot) { [a[i], a[j]] = [a[j], a[i]]; i++; }
    }
    [a[i], a[hi]] = [a[hi], a[i]];      // pivot is now in its final position
    if (i === target) return a[i];
    if (i < target) lo = i + 1; else hi = i - 1;
  }
}`,
      tests: [
        { args: [[3, 2, 1, 5, 6, 4], 2], expected: 5 },
        { args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4 },
        { args: [[1], 1], expected: 1 },
        { args: [[7, 7, 7, 7], 2], expected: 7 },
        { args: [[-1, -2], 1], expected: -1 },
        { args: [[5, 2, 9, 1, 7], 5], expected: 1 },
      ],
    },
  },
  {
    slug: "count-inversions",
    title: "Count Inversions in an Array",
    kind: "coding",
    topic: "sorting",
    difficulty: "hard",
    pattern: "Modified merge sort",
    summary: "Count pairs (i < j) with a[i] > a[j] in O(n log n).",
    statement:
      "An inversion is a pair of indices i < j with nums[i] > nums[j]. Return the number of inversions in nums in O(n log n) time.",
    examples: [
      { input: "nums = [2,4,1,3,5]", output: "3", note: "(2,1), (4,1), (4,3)" },
      { input: "nums = [5,4,3,2,1]", output: "10" },
    ],
    hints: [
      "Brute force checks all pairs in O(n²). Is there a divide-and-conquer way to count pairs across a split?",
      "When merging two sorted halves, whenever you take an element from the right half, it jumps over every remaining element of the left half.",
      "Those jumped-over elements are all larger than it, so add (remaining left elements) to the count.",
    ],
    approach: [
      "Sort recursively. Inversions = inversions inside the left half + inside the right half + inversions that cross the split.",
      "While merging, if left[i] <= right[j] take left (no new inversions). Otherwise take right[j]; it forms an inversion with each of left[i..mid], so add mid − i + 1.",
      "Use ≤ on ties so equal elements are not counted as inversions.",
    ],
    complexity: { time: "O(n log n)", space: "O(n)" },
    pitfalls: ["Using < on ties counts equal pairs as inversions.", "The count can exceed 2³¹ for large n in languages with 32-bit ints."],
    followUps: ["Count reverse pairs where nums[i] > 2·nums[j].", "Solve it with a Fenwick tree."],
    visualize: [{ slug: "merge-sort", input: "array", note: "Watch each “take right” step: that is when inversions are counted." }],
    solution: {
      code: `function solve(nums) {
  const a = nums.slice(), tmp = new Array(a.length);
  function sort(lo, hi) {
    if (hi - lo < 1) return 0;
    const mid = (lo + hi) >> 1;
    let count = sort(lo, mid) + sort(mid + 1, hi);
    let i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) {
      if (a[i] <= a[j]) tmp[k++] = a[i++];
      else { tmp[k++] = a[j++]; count += mid - i + 1; }   // jumps over mid-i+1 larger values
    }
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    for (let t = lo; t <= hi; t++) a[t] = tmp[t];
    return count;
  }
  return sort(0, a.length - 1);
}`,
      tests: [
        { args: [[2, 4, 1, 3, 5]], expected: 3 },
        { args: [[1, 2, 3]], expected: 0 },
        { args: [[3, 2, 1]], expected: 3 },
        { args: [[]], expected: 0 },
        { args: [[1, 1, 1]], expected: 0 },
        { args: [[5, 4, 3, 2, 1]], expected: 10 },
      ],
    },
  },
  {
    slug: "merge-intervals",
    title: "Merge Intervals",
    kind: "coding",
    topic: "sorting",
    difficulty: "medium",
    pattern: "Sort then sweep",
    summary: "Combine all overlapping intervals.",
    statement:
      "Given an array of intervals where intervals[i] = [start, end], merge all overlapping intervals and return the non-overlapping intervals that cover the same ranges. Intervals that touch (such as [1,4] and [4,5]) overlap.",
    examples: [
      { input: "intervals = [[1,3],[2,6],[8,10],[15,18]]", output: "[[1,6],[8,10],[15,18]]" },
      { input: "intervals = [[1,4],[4,5]]", output: "[[1,5]]" },
    ],
    hints: [
      "If the intervals were sorted by start, which neighbours could possibly overlap?",
      "After sorting, an interval overlaps the previous merged one only if its start is ≤ that one's end.",
      "When they overlap, extend the end with a max, never overwrite it.",
    ],
    approach: [
      "Sort by start time (O(n log n)).",
      "Walk through the intervals keeping the last merged interval. If the next start is ≤ its end, merge by setting end = max(end, next end); otherwise start a new merged interval.",
      "Sorting dominates the cost; the sweep is O(n).",
    ],
    complexity: { time: "O(n log n)", space: "O(n) for the output (O(log n) extra if sorting in place)" },
    pitfalls: ["Writing end = next.end instead of max(end, next.end) breaks nested intervals like [1,4],[2,3].", "Not copying intervals before mutating them."],
    followUps: ["Insert a new interval into a sorted list.", "Meeting Rooms II: how many rooms are needed?"],
    visualize: [{ slug: "merge-intervals", input: "intervals", note: "Watch the rows sort by start, then the dashed marker (the open block's end) sweep right as intervals merge." }],
    solution: {
      code: `function solve(intervals) {
  const sorted = intervals.map((x) => x.slice()).sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const interval of sorted) {
    const last = merged[merged.length - 1];
    if (last && interval[0] <= last[1]) last[1] = Math.max(last[1], interval[1]);
    else merged.push(interval);
  }
  return merged;
}`,
      tests: [
        { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
        { args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
        { args: [[[1, 4], [0, 4]]], expected: [[0, 4]] },
        { args: [[[1, 4], [2, 3]]], expected: [[1, 4]] },
        { args: [[[5, 6]]], expected: [[5, 6]] },
        { args: [[]], expected: [] },
      ],
    },
  },
  {
    slug: "squares-of-sorted-array",
    title: "Squares of a Sorted Array",
    kind: "coding",
    topic: "sorting",
    difficulty: "easy",
    pattern: "Two pointers from both ends",
    summary: "Square a sorted array (with negatives) and keep the result sorted, in O(n).",
    statement:
      "Given an integer array nums sorted in non-decreasing order, return an array of the squares of each number, also sorted in non-decreasing order. Squaring and sorting is O(n log n); can you do it in O(n)?",
    examples: [
      { input: "nums = [-4,-1,0,3,10]", output: "[0,1,9,16,100]" },
      { input: "nums = [-7,-3,2,3,11]", output: "[4,9,9,49,121]" },
    ],
    hints: [
      "Where is the largest square: in the middle of the array, or at one of the ends?",
      "The largest absolute values are at the two ends. Compare them.",
      "Fill the output from the back with whichever end has the larger square, and move that pointer inward.",
    ],
    approach: [
      "Place a pointer l at the start and r at the end; allocate the result and a write index at the last position.",
      "Compare |nums[l]| and |nums[r]|: the larger square goes to the write position, then move the corresponding pointer and the write index.",
      "Each element is placed once, so the run time is O(n).",
    ],
    complexity: { time: "O(n)", space: "O(n) for the output" },
    pitfalls: ["Filling the result from the front instead of the back."],
    followUps: ["What if the array is not sorted?", "Do it in place with O(1) extra space (hard)."],
    visualize: [{ slug: "two-sum-sorted", note: "Same shape: two pointers closing in from both ends of a sorted array." }],
    solution: {
      code: `function solve(nums) {
  const out = new Array(nums.length);
  let l = 0, r = nums.length - 1;
  for (let w = nums.length - 1; w >= 0; w--) {
    if (Math.abs(nums[l]) > Math.abs(nums[r])) { out[w] = nums[l] * nums[l]; l++; }
    else { out[w] = nums[r] * nums[r]; r--; }
  }
  return out;
}`,
      tests: [
        { args: [[-4, -1, 0, 3, 10]], expected: [0, 1, 9, 16, 100] },
        { args: [[-7, -3, 2, 3, 11]], expected: [4, 9, 9, 49, 121] },
        { args: [[5]], expected: [25] },
        { args: [[-3, -2, -1]], expected: [1, 4, 9] },
        { args: [[]], expected: [] },
      ],
    },
  },
];
