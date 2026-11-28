/** Interview questions: searching (binary search and its variants). */
export const searchingQuestions = [
  {
    slug: "binary-search-classic",
    title: "Binary Search",
    kind: "coding",
    topic: "searching",
    difficulty: "easy",
    pattern: "Binary search",
    summary: "Find a target in a sorted array in O(log n).",
    statement:
      "Given an array of integers nums sorted in ascending order and an integer target, return the index of target in nums, or −1 if it is not present. You must write an algorithm with O(log n) runtime.",
    examples: [
      { input: "nums = [-1,0,3,5,9,12], target = 9", output: "4" },
      { input: "nums = [-1,0,3,5,9,12], target = 2", output: "-1" },
    ],
    hints: [
      "Compare the target with the middle element. What can you discard?",
      "Keep an inclusive range [lo, hi] and loop while lo <= hi.",
      "Compute mid as lo + Math.floor((hi − lo) / 2), and move lo/hi past mid so the range always shrinks.",
    ],
    approach: [
      "Maintain the invariant: if the target exists, it lies within [lo, hi].",
      "Look at mid. If equal, return it; if nums[mid] < target the target must be to the right, so lo = mid + 1; otherwise hi = mid − 1.",
      "When lo > hi the range is empty and the target is absent. Each step halves the range: O(log n).",
    ],
    complexity: { time: "O(log n)", space: "O(1)" },
    pitfalls: [
      "Writing (lo + hi) / 2 can overflow in languages with fixed-width integers; use lo + (hi − lo) / 2.",
      "Using lo = mid or hi = mid with an inclusive range can loop forever.",
      "Mixing the inclusive (lo <= hi) and half-open (lo < hi) conventions in the same loop.",
    ],
    followUps: ["With duplicates, return the first occurrence.", "What if the array is rotated?"],
    visualize: [{ slug: "binary-search", input: "array-target", note: "Watch lo, mid and hi close in and the eliminated cells dim." }],
    solution: {
      code: `function solve(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
      tests: [
        { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
        { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
        { args: [[5], 5], expected: 0 },
        { args: [[5], -5], expected: -1 },
        { args: [[], 1], expected: -1 },
        { args: [[1, 3, 5, 7, 9, 11], 1], expected: 0 },
        { args: [[1, 3, 5, 7, 9, 11], 11], expected: 5 },
      ],
    },
  },
  {
    slug: "search-insert-position",
    title: "Search Insert Position",
    kind: "coding",
    topic: "searching",
    difficulty: "easy",
    pattern: "Lower bound",
    summary: "Return the index of the target, or where it would be inserted.",
    statement:
      "Given a sorted array of distinct integers and a target value, return the index if the target is found. If not, return the index where it would be inserted to keep the array sorted. Run in O(log n).",
    examples: [
      { input: "nums = [1,3,5,6], target = 5", output: "2" },
      { input: "nums = [1,3,5,6], target = 2", output: "1" },
      { input: "nums = [1,3,5,6], target = 7", output: "4" },
    ],
    hints: [
      "The answer is the first index whose value is ≥ target. This is the “lower bound”.",
      "Use a half-open range [lo, hi) with hi = n, because the answer can be n.",
      "If nums[mid] < target the answer is to the right (lo = mid + 1); otherwise mid might be the answer (hi = mid).",
    ],
    approach: [
      "Binary search for the first position where nums[i] >= target.",
      "Loop while lo < hi. Because hi = mid keeps a possible answer, the loop ends with lo == hi pointing at it.",
      "The same routine returns the insertion point and the leftmost occurrence among duplicates.",
    ],
    complexity: { time: "O(log n)", space: "O(1)" },
    pitfalls: ["Starting with hi = n − 1 makes it impossible to return n for a target larger than everything."],
    followUps: ["Handle duplicates (the same code works).", "Count the elements smaller than x."],
    visualize: [{ slug: "lower-bound", input: "array-target", note: "Try “Target too large”: the answer is n, one past the last cell." }],
    solution: {
      code: `function solve(nums, target) {
  let lo = 0, hi = nums.length;          // answer is in [0, n]
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid;                       // mid could still be the answer
  }
  return lo;
}`,
      tests: [
        { args: [[1, 3, 5, 6], 5], expected: 2 },
        { args: [[1, 3, 5, 6], 2], expected: 1 },
        { args: [[1, 3, 5, 6], 7], expected: 4 },
        { args: [[1, 3, 5, 6], 0], expected: 0 },
        { args: [[], 3], expected: 0 },
        { args: [[1], 1], expected: 0 },
      ],
    },
  },
  {
    slug: "first-last-position",
    title: "Find First and Last Position of Element in Sorted Array",
    kind: "coding",
    topic: "searching",
    difficulty: "medium",
    pattern: "Two lower bounds",
    summary: "Return the leftmost and rightmost index of a target in a sorted array.",
    statement:
      "Given a sorted array of integers nums (duplicates allowed) and a target, return [first, last], the starting and ending positions of target, or [−1, −1] if it is absent. Your algorithm must run in O(log n).",
    examples: [
      { input: "nums = [5,7,7,8,8,10], target = 8", output: "[3,4]" },
      { input: "nums = [5,7,7,8,8,10], target = 6", output: "[-1,-1]" },
    ],
    hints: [
      "A normal binary search finds some occurrence. How do you force it to find the leftmost one?",
      "The first index is the lower bound of target. What is the lower bound of target + 1?",
      "The last occurrence is lowerBound(target + 1) − 1 (for integers).",
    ],
    approach: [
      "Write one helper lowerBound(x) returning the first index with nums[i] >= x.",
      "first = lowerBound(target). If first is out of range or nums[first] != target, return [−1, −1].",
      "last = lowerBound(target + 1) − 1. Two O(log n) searches.",
    ],
    complexity: { time: "O(log n)", space: "O(1)" },
    pitfalls: ["Finding one occurrence and expanding linearly is O(n) for arrays full of the target.", "Forgetting the bounds check before reading nums[first]."],
    followUps: ["Count occurrences of x in a sorted array.", "Do the same for non-integer keys."],
    visualize: [{ slug: "lower-bound", input: "array-target", note: "The “Duplicates of target” example shows the leftmost match being kept as hi moves." }],
    solution: {
      code: `function solve(nums, target) {
  const lowerBound = (x) => {
    let lo = 0, hi = nums.length;
    while (lo < hi) {
      const mid = lo + ((hi - lo) >> 1);
      if (nums[mid] < x) lo = mid + 1; else hi = mid;
    }
    return lo;
  };
  const first = lowerBound(target);
  if (first === nums.length || nums[first] !== target) return [-1, -1];
  return [first, lowerBound(target + 1) - 1];
}`,
      tests: [
        { args: [[5, 7, 7, 8, 8, 10], 8], expected: [3, 4] },
        { args: [[5, 7, 7, 8, 8, 10], 6], expected: [-1, -1] },
        { args: [[], 0], expected: [-1, -1] },
        { args: [[1], 1], expected: [0, 0] },
        { args: [[2, 2], 2], expected: [0, 1] },
        { args: [[1, 2, 3], 4], expected: [-1, -1] },
      ],
    },
  },
  {
    slug: "first-bad-version",
    title: "First Bad Version",
    kind: "coding",
    topic: "searching",
    difficulty: "easy",
    pattern: "Binary search on a predicate",
    summary: "Find the first failing version using as few API calls as possible.",
    statement:
      "Versions 1..n of a product exist, and every version after a bad one is also bad. Given an API isBadVersion(version), find the first bad version while minimising the number of API calls. (Here the function receives n and the number of the first bad version so it can be tested.)",
    examples: [
      { input: "n = 5, firstBad = 4", output: "4", note: "isBadVersion(3) = false, isBadVersion(4) = true" },
      { input: "n = 1, firstBad = 1", output: "1" },
    ],
    hints: [
      "The versions look like [good, good, …, bad, bad, …]. That is a sorted boolean array in disguise.",
      "If mid is bad, the first bad version is mid or earlier; if it is good, it is later.",
      "Keep mid in the range when it is bad (hi = mid), and loop while lo < hi.",
    ],
    approach: [
      "Binary search on the monotone predicate isBadVersion.",
      "If isBadVersion(mid): hi = mid. Else: lo = mid + 1.",
      "When lo == hi that version is the first bad one. About log₂ n calls instead of n.",
    ],
    complexity: { time: "O(log n)", space: "O(1)" },
    pitfalls: ["Computing mid as (lo + hi) / 2 can overflow for n close to 2³¹.", "Using lo <= hi with hi = mid never terminates."],
    followUps: ["Where else does a monotone predicate appear? (Capacity, speed, minimum time problems.)"],
    visualize: [{ slug: "lower-bound", note: "Identical to finding the first element that is ≥ a threshold." }],
    solution: {
      code: `function solve(n, firstBad) {
  const isBadVersion = (v) => v >= firstBad;   // provided by the platform in the real problem
  let lo = 1, hi = n;
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (isBadVersion(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}`,
      tests: [
        { args: [5, 4], expected: 4 },
        { args: [1, 1], expected: 1 },
        { args: [10, 1], expected: 1 },
        { args: [10, 10], expected: 10 },
        { args: [2126753390, 1702766719], expected: 1702766719 },
      ],
    },
  },
  {
    slug: "search-rotated-sorted-array",
    title: "Search in Rotated Sorted Array",
    kind: "coding",
    topic: "searching",
    difficulty: "medium",
    pattern: "Binary search on a rotated array",
    summary: "Search for a target in a sorted array that was rotated at an unknown pivot.",
    statement:
      "A sorted array of distinct integers was rotated at an unknown pivot, for example [0,1,2,4,5,6,7] became [4,5,6,7,0,1,2]. Given the rotated array and a target, return its index or −1. Run in O(log n).",
    examples: [
      { input: "nums = [4,5,6,7,0,1,2], target = 0", output: "4" },
      { input: "nums = [4,5,6,7,0,1,2], target = 3", output: "-1" },
    ],
    hints: [
      "Cut the array at mid. At least one of the two halves is always sorted. How can you tell which?",
      "If nums[lo] <= nums[mid], the left half is sorted.",
      "Check whether the target lies inside the sorted half. If it does, search there; otherwise search the other half.",
    ],
    approach: [
      "At each step compare nums[lo] with nums[mid] to find the sorted half.",
      "If the target is within the sorted half's range, narrow to that half; otherwise discard it.",
      "Each step halves the range, so the time is O(log n).",
    ],
    complexity: { time: "O(log n)", space: "O(1)" },
    pitfalls: ["Using < instead of <= in nums[lo] <= nums[mid] breaks two-element ranges.", "With duplicates the sorted-half test can fail and the worst case becomes O(n)."],
    followUps: ["Same problem with duplicates.", "Find the rotation point first, then search normally."],
    visualize: [{ slug: "binary-search", note: "The same lo/mid/hi mechanics; the only change is deciding which half to keep." }],
    solution: {
      code: `function solve(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {                 // left half is sorted
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {                                     // right half is sorted
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}`,
      tests: [
        { args: [[4, 5, 6, 7, 0, 1, 2], 0], expected: 4 },
        { args: [[4, 5, 6, 7, 0, 1, 2], 3], expected: -1 },
        { args: [[1], 0], expected: -1 },
        { args: [[1], 1], expected: 0 },
        { args: [[3, 1], 1], expected: 1 },
        { args: [[5, 1, 3], 5], expected: 0 },
        { args: [[1, 3], 3], expected: 1 },
      ],
    },
  },
  {
    slug: "find-minimum-rotated",
    title: "Find Minimum in Rotated Sorted Array",
    kind: "coding",
    topic: "searching",
    difficulty: "medium",
    pattern: "Binary search on a rotated array",
    summary: "Find the smallest element of a rotated sorted array in O(log n).",
    statement:
      "A sorted array of unique elements was rotated between 1 and n times. Return its minimum element in O(log n) time.",
    examples: [
      { input: "nums = [3,4,5,1,2]", output: "1" },
      { input: "nums = [4,5,6,7,0,1,2]", output: "0" },
    ],
    hints: [
      "The minimum is the only element smaller than its predecessor, where the rotation “breaks”.",
      "Compare nums[mid] with nums[hi], not with nums[lo].",
      "If nums[mid] > nums[hi] the break (and the minimum) is to the right of mid; otherwise it is at mid or to the left.",
    ],
    approach: [
      "Use lo < hi. If nums[mid] > nums[hi] set lo = mid + 1; else set hi = mid.",
      "Comparing with hi works even when the array is not rotated at all (the right half is then always sorted).",
      "When lo == hi that index holds the minimum.",
    ],
    complexity: { time: "O(log n)", space: "O(1)" },
    pitfalls: ["Comparing with nums[lo] fails for an unrotated array.", "With duplicates you must shrink hi by one when nums[mid] == nums[hi]."],
    followUps: ["Handle duplicates (worst case O(n)).", "Find how many times the array was rotated."],
    visualize: [{ slug: "binary-search", note: "Same halving; the comparison target is the right end instead of a value." }],
    solution: {
      code: `function solve(nums) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] > nums[hi]) lo = mid + 1;   // minimum is to the right of mid
    else hi = mid;                            // mid could be the minimum
  }
  return nums[lo];
}`,
      tests: [
        { args: [[3, 4, 5, 1, 2]], expected: 1 },
        { args: [[4, 5, 6, 7, 0, 1, 2]], expected: 0 },
        { args: [[11, 13, 15, 17]], expected: 11 },
        { args: [[2, 1]], expected: 1 },
        { args: [[1]], expected: 1 },
      ],
    },
  },
  {
    slug: "find-peak-element",
    title: "Find Peak Element",
    kind: "coding",
    topic: "searching",
    difficulty: "medium",
    pattern: "Binary search on slope",
    summary: "Find any element greater than both neighbours in O(log n), even in an unsorted array.",
    statement:
      "A peak element is strictly greater than its neighbours (treat out-of-bounds neighbours as −∞). Given an array where adjacent elements are different, return the index of any peak in O(log n).",
    examples: [
      { input: "nums = [1,2,3,1]", output: "2" },
      { input: "nums = [1,2,1,3,5,6,4]", output: "5", note: "index 1 is also a valid answer" },
    ],
    hints: [
      "Binary search needs sortedness, or does it? What can you conclude from comparing nums[mid] with nums[mid + 1]?",
      "If nums[mid] < nums[mid + 1] you are on an uphill slope.",
      "Walking uphill must reach a peak (the array ends at −∞), so a peak exists to the right.",
    ],
    approach: [
      "If nums[mid] < nums[mid + 1], a peak exists in (mid, hi]: set lo = mid + 1.",
      "Otherwise nums[mid] > nums[mid + 1], so a peak exists in [lo, mid]: set hi = mid.",
      "When lo == hi it is a peak. Binary search works because of the slope guarantee, not because the array is sorted.",
    ],
    complexity: { time: "O(log n)", space: "O(1)" },
    pitfalls: ["Reading nums[mid + 1] when mid is the last index: with lo < hi, mid < hi always holds."],
    followUps: ["Find a peak in a 2D matrix.", "What if neighbours can be equal?"],
    visualize: [{ slug: "binary-search", note: "Same loop shape; the decision uses the slope instead of equality." }],
    solution: {
      code: `function solve(nums) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] < nums[mid + 1]) lo = mid + 1;   // uphill: a peak lies to the right
    else hi = mid;                                  // downhill: a peak lies at mid or left
  }
  return lo;
}`,
      tests: [
        { args: [[1, 2, 3, 1]], expected: 2 },
        { args: [[1, 2, 1, 3, 5, 6, 4]], expected: 5 },
        { args: [[1]], expected: 0 },
        { args: [[2, 1]], expected: 0 },
        { args: [[1, 2]], expected: 1 },
      ],
    },
  },
  {
    slug: "sqrt-x",
    title: "Sqrt(x)",
    kind: "coding",
    topic: "searching",
    difficulty: "easy",
    pattern: "Binary search on the answer",
    summary: "Compute the integer square root without using a built-in power function.",
    statement:
      "Given a non-negative integer x, return the square root of x rounded down to the nearest integer. You may not use built-in exponent functions or operators.",
    examples: [
      { input: "x = 4", output: "2" },
      { input: "x = 8", output: "2", note: "√8 ≈ 2.83, rounded down" },
    ],
    hints: [
      "The answer lies in [0, x]. For a candidate m, is “m² ≤ x” true for small m and false for large m?",
      "That predicate is monotone, so binary search the largest m with m² ≤ x.",
      "Avoid overflow: test m <= x / m instead of m * m <= x.",
    ],
    approach: [
      "Handle x < 2 directly. Otherwise search in [1, x/2].",
      "If mid <= floor(x / mid), mid is a valid candidate: remember it and search higher; otherwise search lower.",
      "Return the last valid candidate. O(log x).",
    ],
    complexity: { time: "O(log x)", space: "O(1)" },
    pitfalls: ["mid * mid overflows 32-bit integers for large x.", "Returning lo instead of the last valid candidate."],
    followUps: ["Compute √x to 6 decimal places.", "Newton's method: how fast does it converge?"],
    visualize: [{ slug: "binary-search", note: "The idea of discarding half the candidates each step is the same, over numbers instead of an array." }],
    solution: {
      code: `function solve(x) {
  if (x < 2) return x;
  let lo = 1, hi = Math.floor(x / 2), ans = 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (mid <= Math.floor(x / mid)) { ans = mid; lo = mid + 1; }   // mid*mid <= x
    else hi = mid - 1;
  }
  return ans;
}`,
      tests: [
        { args: [0], expected: 0 },
        { args: [1], expected: 1 },
        { args: [4], expected: 2 },
        { args: [8], expected: 2 },
        { args: [15], expected: 3 },
        { args: [16], expected: 4 },
        { args: [2147395599], expected: 46339 },
      ],
    },
  },
  {
    slug: "koko-eating-bananas",
    title: "Koko Eating Bananas",
    kind: "coding",
    topic: "searching",
    difficulty: "medium",
    pattern: "Binary search on the answer",
    summary: "Find the minimum eating speed that finishes all piles within h hours.",
    statement:
      "Koko has piles of bananas and h hours. Each hour she picks one pile and eats up to k bananas from it (finishing early wastes the rest of that hour). Return the minimum integer k such that she can eat all the bananas within h hours.",
    examples: [
      { input: "piles = [3,6,7,11], h = 8", output: "4" },
      { input: "piles = [30,11,23,4,20], h = 5", output: "30" },
    ],
    hints: [
      "If speed k works, does any faster speed also work? That monotonicity is the key.",
      "Search k between 1 and the largest pile.",
      "To test a candidate k, sum ceil(pile / k) over all piles and compare it with h.",
    ],
    approach: [
      "Binary search the smallest k in [1, max(piles)] for which hours(k) <= h.",
      "hours(k) = Σ ceil(pile / k). If hours(mid) <= h, mid works so try smaller (hi = mid); otherwise lo = mid + 1.",
      "O(n log m) where m is the largest pile.",
    ],
    complexity: { time: "O(n log m)", space: "O(1)" },
    pitfalls: ["Starting the search at 0 causes division by zero.", "Using floating-point ceil on very large values; use Math.ceil(p / k) carefully or (p + k − 1) / k with integers."],
    followUps: ["Capacity To Ship Packages Within D Days.", "Split Array Largest Sum."],
    visualize: [{ slug: "binary-search", note: "The same monotone yes/no halving, applied to a range of speeds." }],
    solution: {
      code: `function solve(piles, h) {
  const hours = (k) => piles.reduce((sum, p) => sum + Math.ceil(p / k), 0);
  let lo = 1, hi = Math.max(...piles);
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (hours(mid) <= h) hi = mid;     // fast enough: try slower
    else lo = mid + 1;                 // too slow
  }
  return lo;
}`,
      tests: [
        { args: [[3, 6, 7, 11], 8], expected: 4 },
        { args: [[30, 11, 23, 4, 20], 5], expected: 30 },
        { args: [[30, 11, 23, 4, 20], 6], expected: 23 },
        { args: [[1], 1], expected: 1 },
        { args: [[312884470], 312884469], expected: 2 },
      ],
    },
  },
  {
    slug: "median-two-sorted-arrays",
    title: "Median of Two Sorted Arrays",
    kind: "coding",
    topic: "searching",
    difficulty: "hard",
    pattern: "Binary search on a partition",
    summary: "Find the median of two sorted arrays in O(log(min(m, n))).",
    statement:
      "Given two sorted arrays nums1 and nums2 of sizes m and n, return the median of the two arrays combined. The overall run time must be O(log(m + n)).",
    examples: [
      { input: "nums1 = [1,3], nums2 = [2]", output: "2" },
      { input: "nums1 = [1,2], nums2 = [3,4]", output: "2.5" },
    ],
    hints: [
      "Merging is O(m + n). The median splits the merged array into a left half and a right half of (almost) equal size.",
      "Choose how many elements i come from nums1's left part; then j = half − i come from nums2's left part.",
      "A partition is correct when max(left side) ≤ min(right side): aLeft ≤ bRight and bLeft ≤ aRight. Binary search i.",
    ],
    approach: [
      "Search on the shorter array so the search range is log(min(m, n)).",
      "For a candidate i, define aLeft/aRight and bLeft/bRight (use ±∞ at the edges).",
      "If aLeft > bRight, move i left; if bLeft > aRight, move i right; otherwise the partition is valid.",
      "Odd total: the median is max(aLeft, bLeft). Even total: the average of max(left) and min(right).",
    ],
    complexity: { time: "O(log(min(m, n)))", space: "O(1)" },
    pitfalls: ["Not handling empty arrays or i = 0 / i = m with sentinels.", "Binary searching the longer array makes j negative."],
    followUps: ["Find the kth element of two sorted arrays.", "Median of k sorted arrays."],
    visualize: [{ slug: "binary-search", note: "Binary search again, this time over partition points instead of values." }],
    solution: {
      code: `function solve(a, b) {
  if (a.length > b.length) return solve(b, a);     // search the shorter array
  const m = a.length, n = b.length, half = (m + n + 1) >> 1;
  let lo = 0, hi = m;
  while (lo <= hi) {
    const i = (lo + hi) >> 1, j = half - i;
    const aLeft = i === 0 ? -Infinity : a[i - 1], aRight = i === m ? Infinity : a[i];
    const bLeft = j === 0 ? -Infinity : b[j - 1], bRight = j === n ? Infinity : b[j];
    if (aLeft <= bRight && bLeft <= aRight) {
      return (m + n) % 2
        ? Math.max(aLeft, bLeft)
        : (Math.max(aLeft, bLeft) + Math.min(aRight, bRight)) / 2;
    }
    if (aLeft > bRight) hi = i - 1; else lo = i + 1;
  }
}`,
      tests: [
        { args: [[1, 3], [2]], expected: 2 },
        { args: [[1, 2], [3, 4]], expected: 2.5 },
        { args: [[], [1]], expected: 1 },
        { args: [[0, 0], [0, 0]], expected: 0 },
        { args: [[2], []], expected: 2 },
        { args: [[1, 3, 8], [7, 9, 10, 11]], expected: 8 },
      ],
    },
  },
];
