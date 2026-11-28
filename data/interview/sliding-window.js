/** Interview questions: sliding window, prefix sums and one-pass scans. */
export const slidingWindowQuestions = [
  {
    slug: "maximum-average-subarray",
    title: "Maximum Average Subarray I",
    kind: "coding",
    topic: "sliding-window",
    difficulty: "easy",
    pattern: "Fixed-size sliding window",
    summary: "Find the contiguous subarray of length k with the largest average.",
    statement:
      "You are given an integer array nums and an integer k. Find the contiguous subarray of length k that has the maximum average value and return that value.",
    examples: [
      { input: "nums = [1,12,-5,-6,50,3], k = 4", output: "12.75", note: "(12 − 5 − 6 + 50) / 4" },
      { input: "nums = [5], k = 1", output: "5" },
    ],
    hints: [
      "Maximising the average of a fixed-length window is the same as maximising its sum.",
      "Recomputing every window sum costs O(n·k). What changes between two neighbouring windows?",
      "Add the element entering on the right and subtract the one leaving on the left.",
    ],
    approach: [
      "Compute the sum of the first k elements.",
      "Slide the window: sum += nums[r] − nums[r − k]; track the maximum sum.",
      "Return maxSum / k. Each element is added and removed once: O(n).",
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    pitfalls: ["Integer division in languages that truncate: divide as a floating-point value.", "Initialising the maximum with 0 breaks all-negative arrays; start from the first window."],
    followUps: ["Return the start index of the best window.", "What if k is larger than the array?"],
    visualize: [{ slug: "sliding-window-max-sum", input: "array-k", note: "Watch the window sum update in O(1) per slide." }],
    solution: {
      code: `function solve(nums, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i];
  let best = sum;
  for (let r = k; r < nums.length; r++) {
    sum += nums[r] - nums[r - k];       // enter on the right, leave on the left
    best = Math.max(best, sum);
  }
  return best / k;
}`,
      tests: [
        { args: [[1, 12, -5, -6, 50, 3], 4], expected: 12.75 },
        { args: [[5], 1], expected: 5 },
        { args: [[0, 4, 0, 3, 2], 1], expected: 4 },
        { args: [[-1], 1], expected: -1 },
        { args: [[-3, -2, -5, -1], 2], expected: -2.5 },
      ],
    },
  },
  {
    slug: "best-time-buy-sell-stock",
    title: "Best Time to Buy and Sell Stock",
    kind: "coding",
    topic: "sliding-window",
    difficulty: "easy",
    pattern: "One-pass scan (running minimum)",
    summary: "Find the maximum profit from one buy followed by one sell.",
    statement:
      "You are given an array prices where prices[i] is the price of a stock on day i. Choose one day to buy and a later day to sell to maximise profit. Return the maximum profit, or 0 if no profit is possible.",
    examples: [
      { input: "prices = [7,1,5,3,6,4]", output: "5", note: "buy at 1, sell at 6" },
      { input: "prices = [7,6,4,3,1]", output: "0" },
    ],
    hints: [
      "For each selling day, which buying day gives the best profit?",
      "The cheapest price seen so far.",
      "Scan once, tracking the minimum price so far and the best profit minPrice would give today.",
    ],
    approach: [
      "Keep minPrice (initially Infinity) and best (initially 0).",
      "For each price: best = max(best, price − minPrice), then minPrice = min(minPrice, price).",
      "This is Kadane's algorithm on the array of daily price differences.",
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    pitfalls: ["Selling before buying: update minPrice only after computing today's profit (or ensure it uses earlier days).", "Returning a negative profit instead of 0."],
    followUps: ["Unlimited transactions (sum every upward step).", "At most k transactions (DP)."],
    visualize: [{ slug: "kadane", note: "Run Kadane on the differences between days to see the same idea." }],
    solution: {
      code: `function solve(prices) {
  let minPrice = Infinity, best = 0;
  for (const price of prices) {
    best = Math.max(best, price - minPrice);   // sell today
    minPrice = Math.min(minPrice, price);      // best day to have bought so far
  }
  return best;
}`,
      tests: [
        { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
        { args: [[7, 6, 4, 3, 1]], expected: 0 },
        { args: [[1]], expected: 0 },
        { args: [[2, 4, 1]], expected: 2 },
        { args: [[3, 3, 3]], expected: 0 },
        { args: [[]], expected: 0 },
      ],
    },
  },
  {
    slug: "maximum-subarray",
    title: "Maximum Subarray",
    kind: "coding",
    topic: "sliding-window",
    difficulty: "medium",
    pattern: "Kadane's algorithm",
    summary: "Find the contiguous subarray with the largest sum.",
    statement:
      "Given an integer array nums, find the contiguous subarray (containing at least one number) that has the largest sum and return that sum.",
    examples: [
      { input: "nums = [-2,1,-3,4,-1,2,1,-5,4]", output: "6", note: "subarray [4,-1,2,1]" },
      { input: "nums = [5,4,-1,7,8]", output: "23" },
    ],
    hints: [
      "Brute force checks every subarray in O(n²). For each ending position, which start is best?",
      "The best subarray ending at i is either nums[i] alone or nums[i] added to the best subarray ending at i − 1.",
      "If the running sum becomes negative it can only hurt, so restart from the current element.",
    ],
    approach: [
      "cur = best subarray sum ending here = max(nums[i], cur + nums[i]).",
      "best = max(best, cur). One pass, O(1) space.",
      "Initialise both with nums[0] so all-negative arrays return the largest single element.",
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    pitfalls: ["Initialising best with 0 makes all-negative arrays return 0 (wrong).", "Resetting cur to 0 instead of to nums[i]."],
    followUps: ["Return the subarray's indices.", "Maximum Product Subarray (track both min and max).", "Divide-and-conquer solution."],
    visualize: [{ slug: "kadane", input: "array", note: "Every step shows “extend or restart” and the best subarray so far." }],
    solution: {
      code: `function solve(nums) {
  let cur = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);   // extend the run or restart here
    best = Math.max(best, cur);
  }
  return best;
}`,
      tests: [
        { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
        { args: [[1]], expected: 1 },
        { args: [[5, 4, -1, 7, 8]], expected: 23 },
        { args: [[-3, -2, -1]], expected: -1 },
        { args: [[-2, -1]], expected: -1 },
        { args: [[0, 0, 0]], expected: 0 },
      ],
    },
  },
  {
    slug: "minimum-size-subarray-sum",
    title: "Minimum Size Subarray Sum",
    kind: "coding",
    topic: "sliding-window",
    difficulty: "medium",
    pattern: "Variable-size sliding window",
    summary: "Find the shortest subarray whose sum reaches a target.",
    statement:
      "Given an array of positive integers nums and a positive integer target, return the minimal length of a contiguous subarray whose sum is greater than or equal to target. If there is no such subarray, return 0.",
    examples: [
      { input: "target = 7, nums = [2,3,1,2,4,3]", output: "2", note: "[4,3]" },
      { input: "target = 11, nums = [1,1,1,1,1,1,1,1]", output: "0" },
    ],
    hints: [
      "All numbers are positive, so adding an element always increases the sum and removing one always decreases it.",
      "Grow the window on the right until the sum is large enough.",
      "Then shrink from the left as long as the sum still reaches the target, recording the length each time.",
    ],
    approach: [
      "Expand r, adding nums[r] to the sum.",
      "While sum ≥ target: record r − l + 1, subtract nums[l], l++.",
      "Each element enters and leaves at most once, so it is O(n) even though there is a nested loop. Positivity is what makes shrinking safe.",
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    pitfalls: ["With negative numbers the window technique is invalid; use prefix sums plus a deque or ordered structure.", "Using if instead of while for the shrink step."],
    followUps: ["Do an O(n log n) binary search on prefix sums.", "What if the array can contain negatives?"],
    visualize: [{ slug: "min-size-subarray-sum", input: "target-array", note: "Watch the window expand, record, then shrink." }],
    solution: {
      code: `function solve(target, nums) {
  let l = 0, sum = 0, best = Infinity;
  for (let r = 0; r < nums.length; r++) {
    sum += nums[r];
    while (sum >= target) {
      best = Math.min(best, r - l + 1);
      sum -= nums[l++];
    }
  }
  return best === Infinity ? 0 : best;
}`,
      tests: [
        { args: [7, [2, 3, 1, 2, 4, 3]], expected: 2 },
        { args: [4, [1, 4, 4]], expected: 1 },
        { args: [11, [1, 1, 1, 1, 1, 1, 1, 1]], expected: 0 },
        { args: [15, [1, 2, 3, 4, 5]], expected: 5 },
        { args: [5, []], expected: 0 },
      ],
    },
  },
  {
    slug: "longest-substring-without-repeating",
    title: "Longest Substring Without Repeating Characters",
    kind: "coding",
    topic: "sliding-window",
    difficulty: "medium",
    pattern: "Variable window + hash map",
    summary: "Find the length of the longest substring with all distinct characters.",
    statement:
      "Given a string s, find the length of the longest substring without repeating characters.",
    examples: [
      { input: 's = "abcabcbb"', output: "3", note: '"abc"' },
      { input: 's = "pwwkew"', output: "3", note: '"wke"' },
    ],
    hints: [
      "Keep a window [start, i] that contains no repeated character.",
      "When s[i] already appears inside the window, the window's start has to move past that earlier occurrence.",
      "Remember each character's last index so you can jump start directly instead of shrinking one step at a time.",
    ],
    approach: [
      "Map each character to the index where it was last seen.",
      "For s[i], if it was seen at an index ≥ start, set start = lastIndex + 1.",
      "Update the map and the best length i − start + 1. One pass, O(n).",
    ],
    complexity: { time: "O(n)", space: "O(min(n, alphabet))" },
    pitfalls: ["Moving start backwards: for input 'abba', check that the previous index is ≥ start before using it.", "Forgetting to update the map when no repeat is found."],
    followUps: ["Longest substring with at most k distinct characters.", "Return the substring itself."],
    visualize: [{ slug: "min-size-subarray-sum", note: "Same expand-and-shrink window mechanics, with a different validity rule." }],
    solution: {
      code: `function solve(s) {
  const last = new Map();               // character -> last index
  let start = 0, best = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (last.has(c) && last.get(c) >= start) start = last.get(c) + 1;
    last.set(c, i);
    best = Math.max(best, i - start + 1);
  }
  return best;
}`,
      tests: [
        { args: ["abcabcbb"], expected: 3 },
        { args: ["bbbbb"], expected: 1 },
        { args: ["pwwkew"], expected: 3 },
        { args: [""], expected: 0 },
        { args: ["dvdf"], expected: 3 },
        { args: ["abba"], expected: 2 },
        { args: [" "], expected: 1 },
      ],
    },
  },
  {
    slug: "longest-repeating-character-replacement",
    title: "Longest Repeating Character Replacement",
    kind: "coding",
    topic: "sliding-window",
    difficulty: "medium",
    pattern: "Variable window + frequency counts",
    summary: "Longest run you can make by replacing at most k characters.",
    statement:
      "Given a string s of uppercase letters and an integer k, you may change at most k characters to any other uppercase letter. Return the length of the longest substring containing the same letter after those changes.",
    examples: [
      { input: 's = "ABAB", k = 2', output: "4" },
      { input: 's = "AABABBA", k = 1', output: "4" },
    ],
    hints: [
      "A window is valid if (window length − count of its most frequent letter) ≤ k.",
      "Expand the window to the right, tracking letter counts.",
      "When the window becomes invalid, shrink it from the left by one.",
    ],
    approach: [
      "Keep counts per letter and the maximum count seen in any window so far (maxFreq).",
      "Add s[r]. If length − maxFreq > k, remove s[l] and move l.",
      "The answer is the largest window ever kept. maxFreq never needs to shrink: a smaller maxFreq could not produce a longer valid window.",
    ],
    complexity: { time: "O(n)", space: "O(1) (26 letters)" },
    pitfalls: ["Recomputing the max frequency over 26 letters each step is correct but slower (still O(26n)).", "Using if vs while: with the monotone maxFreq trick one removal per step is enough."],
    followUps: ["Max Consecutive Ones III (the same pattern on a binary array).", "Support lowercase and digits as well."],
    visualize: [{ slug: "min-size-subarray-sum", note: "A variable window that shrinks when a budget is exceeded." }],
    solution: {
      code: `function solve(s, k) {
  const count = new Array(26).fill(0);
  let left = 0, maxFreq = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    maxFreq = Math.max(maxFreq, ++count[s.charCodeAt(right) - 65]);
    while (right - left + 1 - maxFreq > k) {   // more than k replacements needed
      count[s.charCodeAt(left) - 65]--;
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      tests: [
        { args: ["ABAB", 2], expected: 4 },
        { args: ["AABABBA", 1], expected: 4 },
        { args: ["A", 0], expected: 1 },
        { args: ["ABC", 0], expected: 1 },
        { args: ["AAAA", 2], expected: 4 },
        { args: ["", 1], expected: 0 },
      ],
    },
  },
  {
    slug: "permutation-in-string",
    title: "Permutation in String",
    kind: "coding",
    topic: "sliding-window",
    difficulty: "medium",
    pattern: "Fixed window + frequency counts",
    summary: "Does s2 contain any permutation of s1 as a substring?",
    statement:
      "Given two strings s1 and s2 of lowercase letters, return true if s2 contains a permutation of s1, that is, if one of s1's permutations is a substring of s2.",
    examples: [
      { input: 's1 = "ab", s2 = "eidbaooo"', output: "true", note: '"ba"' },
      { input: 's1 = "ab", s2 = "eidboaoo"', output: "false" },
    ],
    hints: [
      "Two strings are permutations of each other exactly when their letter counts match.",
      "Only windows of length |s1| matter.",
      "Slide a window of that length over s2, updating the counts as characters enter and leave.",
    ],
    approach: [
      "Count the letters of s1. Slide a window of length |s1| across s2, adding the entering letter and removing the leaving one.",
      "After each slide compare the two 26-element count arrays; a match means true.",
      "O(26·n) = O(n). (A matches counter reduces the comparison to O(1).)",
    ],
    complexity: { time: "O(n)", space: "O(1) (26 letters)" },
    pitfalls: ["Comparing sorted substrings is O(n·k log k).", "Returning early when s1 is longer than s2 matters for index safety."],
    followUps: ["Find All Anagrams in a String (collect every start index).", "Minimum Window Substring (hard)."],
    visualize: [{ slug: "sliding-window-max-sum", note: "A fixed-size window sliding one step at a time." }],
    solution: {
      code: `function solve(s1, s2) {
  if (s1.length > s2.length) return false;
  const need = new Array(26).fill(0), have = new Array(26).fill(0), A = 97;
  for (const c of s1) need[c.charCodeAt(0) - A]++;
  const k = s1.length;
  for (let i = 0; i < s2.length; i++) {
    have[s2.charCodeAt(i) - A]++;                       // letter enters the window
    if (i >= k) have[s2.charCodeAt(i - k) - A]--;       // letter leaves the window
    if (i >= k - 1 && need.every((v, idx) => v === have[idx])) return true;
  }
  return false;
}`,
      tests: [
        { args: ["ab", "eidbaooo"], expected: true },
        { args: ["ab", "eidboaoo"], expected: false },
        { args: ["a", "a"], expected: true },
        { args: ["abc", "ab"], expected: false },
        { args: ["adc", "dcda"], expected: true },
        { args: ["hello", "ooolleoooleh"], expected: false },
      ],
    },
  },
  {
    slug: "sliding-window-maximum",
    title: "Sliding Window Maximum",
    kind: "coding",
    topic: "sliding-window",
    difficulty: "hard",
    pattern: "Monotonic deque",
    summary: "Report the maximum of every window of size k in O(n).",
    statement:
      "You are given an array nums and a sliding window of size k that moves from the left to the right, one position at a time. Return an array containing the maximum of each window.",
    examples: [
      { input: "nums = [1,3,-1,-3,5,3,6,7], k = 3", output: "[3,3,5,5,6,7]" },
      { input: "nums = [1], k = 1", output: "[1]" },
    ],
    hints: [
      "Scanning each window is O(n·k). Which elements can never become the maximum of a future window?",
      "If a new element is larger than earlier elements in the window, those earlier elements are useless.",
      "Keep a deque of indices whose values are in decreasing order; the front is the current maximum.",
    ],
    approach: [
      "For each i, pop indices from the back while their value ≤ nums[i], then push i.",
      "Pop the front if it has slid out of the window (index ≤ i − k).",
      "Once i ≥ k − 1, the front of the deque is the window maximum. Each index is pushed and popped at most once: O(n).",
    ],
    complexity: { time: "O(n)", space: "O(k)" },
    pitfalls: ["Storing values instead of indices makes it impossible to expire old elements.", "Popping with < instead of ≤ is fine for correctness but keeps duplicates longer."],
    followUps: ["Sliding window minimum.", "Why can a heap solve it only in O(n log n)?"],
    visualize: [
      { slug: "sliding-window-maximum", input: "array-k", note: "The monotonic deque in action: pops from the back, expiry from the front." },
      { slug: "sliding-window-max-sum", note: "The same window mechanics with a running sum instead of a deque." },
    ],
    solution: {
      code: `function solve(nums, k) {
  const out = [];
  const dq = [];                  // indices; their values decrease from front to back
  let head = 0;
  for (let i = 0; i < nums.length; i++) {
    while (dq.length > head && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();
    dq.push(i);
    if (dq[head] <= i - k) head++;            // front slid out of the window
    if (i >= k - 1) out.push(nums[dq[head]]);
  }
  return out;
}`,
      tests: [
        { args: [[1, 3, -1, -3, 5, 3, 6, 7], 3], expected: [3, 3, 5, 5, 6, 7] },
        { args: [[1], 1], expected: [1] },
        { args: [[9, 11], 2], expected: [11] },
        { args: [[4, 3, 2, 1], 2], expected: [4, 3, 2] },
        { args: [[1, -1], 1], expected: [1, -1] },
        { args: [[7, 2, 4], 2], expected: [7, 4] },
      ],
    },
  },
  {
    slug: "subarray-sum-equals-k",
    title: "Subarray Sum Equals K",
    kind: "coding",
    topic: "sliding-window",
    difficulty: "medium",
    pattern: "Prefix sums + hash map",
    summary: "Count the subarrays whose sum equals k (negative numbers allowed).",
    statement:
      "Given an array of integers nums and an integer k, return the total number of contiguous subarrays whose sum equals k. The array may contain negative numbers and zeros.",
    examples: [
      { input: "nums = [1,1,1], k = 2", output: "2" },
      { input: "nums = [1,2,3], k = 3", output: "2", note: "[1,2] and [3]" },
    ],
    hints: [
      "A sliding window fails because negative numbers break the 'sum only grows' assumption.",
      "Let prefix[i] be the sum of the first i elements. The sum of a subarray (j, i] is prefix[i] − prefix[j].",
      "You need prefix[i] − prefix[j] = k, so count earlier prefixes equal to prefix[i] − k.",
    ],
    approach: [
      "Keep a map from prefix sum to how many times it has occurred; start with {0: 1} for the empty prefix.",
      "At each element update the running sum, add map[sum − k] to the answer, then record the sum in the map.",
      "One pass, O(n) time and space.",
    ],
    complexity: { time: "O(n)", space: "O(n)" },
    pitfalls: ["Forgetting the initial {0: 1} misses subarrays that start at index 0.", "Recording the current sum before querying counts the empty subarray when k = 0."],
    followUps: ["Count subarrays divisible by k.", "Longest subarray with sum k."],
    visualize: [{ slug: "subarray-sum-equals-k", input: "array-k", note: "Watch the prefix-sum map answer “how many earlier prefixes equal sum − k?” at every step." }],
    solution: {
      code: `function solve(nums, k) {
  const seen = new Map([[0, 1]]);      // prefix sum -> occurrences (empty prefix = 0)
  let sum = 0, count = 0;
  for (const x of nums) {
    sum += x;
    count += seen.get(sum - k) ?? 0;   // earlier prefixes that make a subarray summing to k
    seen.set(sum, (seen.get(sum) ?? 0) + 1);
  }
  return count;
}`,
      tests: [
        { args: [[1, 1, 1], 2], expected: 2 },
        { args: [[1, 2, 3], 3], expected: 2 },
        { args: [[1], 0], expected: 0 },
        { args: [[1, -1, 0], 0], expected: 3 },
        { args: [[], 0], expected: 0 },
        { args: [[3, 4, 7, 2, -3, 1, 4, 2], 7], expected: 4 },
      ],
    },
  },
  {
    slug: "product-except-self",
    title: "Product of Array Except Self",
    kind: "coding",
    topic: "sliding-window",
    difficulty: "medium",
    pattern: "Prefix and suffix products",
    summary: "For each index, the product of all other elements, without division.",
    statement:
      "Given an integer array nums, return an array answer where answer[i] is the product of all the elements of nums except nums[i]. You must run in O(n) time and without using the division operation.",
    examples: [
      { input: "nums = [1,2,3,4]", output: "[24,12,8,6]" },
      { input: "nums = [-1,1,0,-3,3]", output: "[0,0,9,0,0]" },
    ],
    hints: [
      "answer[i] = (product of everything to the left of i) × (product of everything to the right of i).",
      "Compute the left products in one pass and store them in the output array.",
      "Then walk from the right with a running suffix product and multiply it into the output.",
    ],
    approach: [
      "Pass 1: out[i] = product of nums[0..i−1] (out[0] = 1).",
      "Pass 2 from the right: keep suffix = product of nums[i+1..]; out[i] *= suffix; suffix *= nums[i].",
      "Two linear passes, O(1) extra space besides the output. Zeros are handled naturally, unlike the division approach.",
    ],
    complexity: { time: "O(n)", space: "O(1) extra (output not counted)" },
    pitfalls: ["Dividing the total product by nums[i] fails when the array contains zeros.", "Overflow with large values in fixed-width integer languages."],
    followUps: ["Do it with division when there are no zeros.", "Trapping Rain Water also uses prefix and suffix maxima."],
    visualize: [{ slug: "product-except-self", input: "array", note: "See the left-product pass, then the right-product pass multiplying into the same array." }],
    solution: {
      code: `function solve(nums) {
  const n = nums.length, out = new Array(n).fill(1);
  let prefix = 1;
  for (let i = 0; i < n; i++) { out[i] = prefix; prefix *= nums[i]; }       // product of everything to the left
  let suffix = 1;
  for (let i = n - 1; i >= 0; i--) { out[i] *= suffix; suffix *= nums[i]; } // times everything to the right
  return out;
}`,
      tests: [
        { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
        { args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
        { args: [[2, 3]], expected: [3, 2] },
        { args: [[0, 0]], expected: [0, 0] },
        { args: [[5]], expected: [1] },
      ],
    },
  },
];
