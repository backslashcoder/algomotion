/** Interview questions: two pointers and in-place array manipulation. */
export const twoPointerQuestions = [
  {
    slug: "two-sum-ii-sorted",
    title: "Two Sum II: Input Array Is Sorted",
    kind: "coding",
    topic: "two-pointers",
    difficulty: "medium",
    pattern: "Two pointers (opposite ends)",
    summary: "Find the pair that sums to a target in a sorted array using O(1) space.",
    statement:
      "Given a 1-indexed array of integers numbers sorted in non-decreasing order, find two numbers that add up to a target. Return their 1-based indices [index1, index2] with index1 < index2. Exactly one solution exists and you may not use the same element twice. Use only constant extra space.",
    examples: [
      { input: "numbers = [2,7,11,15], target = 9", output: "[1,2]" },
      { input: "numbers = [2,3,4], target = 6", output: "[1,3]" },
    ],
    hints: [
      "A hash map solves the unsorted version, but it needs O(n) space. How does sortedness help?",
      "Put one pointer at each end and look at the sum.",
      "If the sum is too small only moving the left pointer can raise it; if it is too large only moving the right pointer can lower it.",
    ],
    approach: [
      "Start l = 0, r = n − 1.",
      "sum < target → l++ (the left value is too small to pair with anything still available). sum > target → r--. Equal → done.",
      "Every step discards one element for good, so the loop runs at most n − 1 times.",
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    pitfalls: ["Returning 0-based indices when the problem asks for 1-based.", "Using the same element twice: the loop condition must be l < r."],
    followUps: ["Return all unique pairs.", "What if the array is not sorted?"],
    visualize: [{ slug: "two-sum-sorted", input: "array-target", note: "Step through the l/r pointers and see each discarded element dim." }],
    solution: {
      code: `function solve(numbers, target) {
  let l = 0, r = numbers.length - 1;
  while (l < r) {
    const sum = numbers[l] + numbers[r];
    if (sum === target) return [l + 1, r + 1];
    if (sum < target) l++;
    else r--;
  }
  return [];
}`,
      tests: [
        { args: [[2, 7, 11, 15], 9], expected: [1, 2] },
        { args: [[2, 3, 4], 6], expected: [1, 3] },
        { args: [[-1, 0], -1], expected: [1, 2] },
        { args: [[1, 2, 3, 4, 4, 9, 56, 90], 8], expected: [4, 5] },
        { args: [[1, 2], 100], expected: [] },
      ],
    },
  },
  {
    slug: "two-sum-hash-map",
    title: "Two Sum",
    kind: "coding",
    topic: "two-pointers",
    difficulty: "easy",
    pattern: "Hash map complement lookup",
    summary: "The classic: find two indices whose values add up to a target in an unsorted array.",
    statement:
      "Given an array of integers nums and an integer target, return the indices of the two numbers that add up to target. Each input has exactly one solution and you may not use the same element twice. You can return the answer in any order.",
    examples: [
      { input: "nums = [2,7,11,15], target = 9", output: "[0,1]" },
      { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
    ],
    hints: [
      "Brute force checks every pair in O(n²). For each x, what exactly are you looking for?",
      "You are looking for target − x. How can you find it in O(1)?",
      "Store each value's index in a hash map as you scan, and check for the complement before inserting the current value.",
    ],
    approach: [
      "Scan left to right keeping a map value → index of the elements already seen.",
      "For nums[i], if target − nums[i] is in the map, return [map index, i].",
      "Otherwise store nums[i]. Checking before inserting prevents using one element twice.",
      "Sorting plus two pointers is O(n log n) and loses the original indices unless you keep them.",
    ],
    complexity: { time: "O(n)", space: "O(n)" },
    pitfalls: ["Inserting the current value into the map before checking for its complement can pair an element with itself (for example a single 3 with target 6).", "Assuming the array is sorted."],
    followUps: ["Return all pairs.", "Design it for a stream of numbers (TwoSum data structure)."],
    visualize: [
      { slug: "two-sum-hash-map", input: "array-target", note: "Watch the map fill up and each new value look up its complement." },
      { slug: "two-sum-sorted", note: "The sorted variant needs no hash map: compare the two-pointer approach." },
    ],
    solution: {
      code: `function solve(nums, target) {
  const seen = new Map();            // value -> index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
      tests: [
        { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
        { args: [[3, 2, 4], 6], expected: [1, 2] },
        { args: [[3, 3], 6], expected: [0, 1] },
        { args: [[-1, -2, -3, -4, -5], -8], expected: [2, 4] },
        { args: [[1, 2], 10], expected: [] },
      ],
    },
  },
  {
    slug: "three-sum",
    title: "3Sum",
    kind: "coding",
    topic: "two-pointers",
    difficulty: "medium",
    pattern: "Sort + two pointers",
    summary: "Find all unique triplets that sum to zero.",
    statement:
      "Given an integer array nums, return all unique triplets [nums[i], nums[j], nums[k]] such that i, j and k are distinct and the three values sum to 0. The solution set must not contain duplicate triplets.",
    examples: [
      { input: "nums = [-1,0,1,2,-1,-4]", output: "[[-1,-1,2],[-1,0,1]]" },
      { input: "nums = [0,0,0]", output: "[[0,0,0]]" },
    ],
    hints: [
      "Fix one number. The remaining problem is Two Sum on the rest of the array.",
      "Sort first so two pointers and duplicate skipping become possible.",
      "Skip duplicate values for the fixed number and for the pointers after you record a triplet.",
    ],
    approach: [
      "Sort the array. For each index i (stopping when nums[i] > 0), run two pointers l = i + 1, r = n − 1 looking for −nums[i].",
      "On a match record the triplet, move both pointers, and skip equal values on both sides.",
      "Skip i when nums[i] equals nums[i − 1]. Total O(n²).",
    ],
    complexity: { time: "O(n²)", space: "O(1) extra (excluding output and sort)" },
    pitfalls: ["Forgetting to skip duplicates produces repeated triplets.", "Skipping duplicates before processing the first occurrence loses valid answers such as [-1,-1,2]."],
    followUps: ["3Sum Closest.", "4Sum: how does it generalise to k-Sum?"],
    visualize: [{ slug: "two-sum-sorted", note: "The inner loop is exactly this two-pointer search." }],
    compare: "unordered-nested",
    solution: {
      code: `function solve(nums) {
  const a = nums.slice().sort((x, y) => x - y), out = [];
  for (let i = 0; i < a.length - 2; i++) {
    if (a[i] > 0) break;                          // no way to reach 0 any more
    if (i > 0 && a[i] === a[i - 1]) continue;     // skip duplicate anchors
    let l = i + 1, r = a.length - 1;
    while (l < r) {
      const sum = a[i] + a[l] + a[r];
      if (sum < 0) l++;
      else if (sum > 0) r--;
      else {
        out.push([a[i], a[l], a[r]]);
        l++; r--;
        while (l < r && a[l] === a[l - 1]) l++;   // skip duplicates on both sides
        while (l < r && a[r] === a[r + 1]) r--;
      }
    }
  }
  return out;
}`,
      tests: [
        { args: [[-1, 0, 1, 2, -1, -4]], expected: [[-1, -1, 2], [-1, 0, 1]] },
        { args: [[0, 1, 1]], expected: [] },
        { args: [[0, 0, 0]], expected: [[0, 0, 0]] },
        { args: [[0, 0, 0, 0]], expected: [[0, 0, 0]] },
        { args: [[-2, 0, 1, 1, 2]], expected: [[-2, 0, 2], [-2, 1, 1]] },
        { args: [[]], expected: [] },
      ],
    },
  },
  {
    slug: "container-with-most-water",
    title: "Container With Most Water",
    kind: "coding",
    topic: "two-pointers",
    difficulty: "medium",
    pattern: "Two pointers (greedy shrink)",
    summary: "Pick two lines that hold the most water.",
    statement:
      "You are given an array height where height[i] is the height of a vertical line at position i. Choose two lines that, together with the x-axis, form a container holding the most water. Return that maximum amount.",
    examples: [
      { input: "height = [1,8,6,2,5,4,8,3,7]", output: "49" },
      { input: "height = [1,1]", output: "1" },
    ],
    hints: [
      "The area for lines i < j is (j − i) · min(height[i], height[j]).",
      "Start with the widest container. To get a larger area, the width shrinks, so something else must improve.",
      "Moving the taller line can never help (the shorter one still limits the height). Move the shorter line.",
    ],
    approach: [
      "Start with l = 0 and r = n − 1 and track the best area.",
      "Compute the area, then move the pointer at the shorter line inward.",
      "Why it is safe: any container using the shorter line with a narrower width cannot beat the current one, so that line can be discarded.",
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    pitfalls: ["Moving the taller pointer, or both pointers, loses the optimum.", "Using the max instead of the min of the two heights."],
    followUps: ["Trapping Rain Water: water over bars, not between two lines."],
    visualize: [{ slug: "two-sum-sorted", note: "Opposite-end pointers again, here driven by “move the weaker side”." }],
    solution: {
      code: `function solve(height) {
  let l = 0, r = height.length - 1, best = 0;
  while (l < r) {
    best = Math.max(best, (r - l) * Math.min(height[l], height[r]));
    if (height[l] < height[r]) l++;      // the shorter line limits the height: move it
    else r--;
  }
  return best;
}`,
      tests: [
        { args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49 },
        { args: [[1, 1]], expected: 1 },
        { args: [[4, 3, 2, 1, 4]], expected: 16 },
        { args: [[1, 2, 1]], expected: 2 },
        { args: [[5]], expected: 0 },
      ],
    },
  },
  {
    slug: "remove-duplicates-sorted",
    title: "Remove Duplicates from Sorted Array",
    kind: "coding",
    topic: "two-pointers",
    difficulty: "easy",
    pattern: "Read / write pointers",
    summary: "Compact a sorted array in place so each value appears once.",
    statement:
      "Given an integer array nums sorted in non-decreasing order, remove the duplicates in place so that each unique element appears once and the relative order is kept. Return k, the number of unique elements; the first k positions must hold them. (Here the function returns that unique prefix so it can be checked.)",
    examples: [
      { input: "nums = [1,1,2]", output: "k = 2, nums = [1,2,_]" },
      { input: "nums = [0,0,1,1,1,2,2,3,3,4]", output: "k = 5, nums = [0,1,2,3,4,_,_,_,_,_]" },
    ],
    hints: [
      "Because the array is sorted, duplicates are adjacent.",
      "Keep a write position w for the next unique value, and a read position r scanning ahead.",
      "Compare nums[r] with the last kept value nums[w − 1]; write only when it differs.",
    ],
    approach: [
      "w = 1 (the first element is always kept). For r from 1 to n − 1: if nums[r] != nums[w − 1], set nums[w++] = nums[r].",
      "The first w elements are the answer and w is k.",
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    pitfalls: ["Comparing with nums[r − 1] instead of the last kept value is fine here but breaks the 'allow at most two copies' follow-up.", "Not handling an empty array."],
    followUps: ["Allow each value at most twice.", "Same for an unsorted array (needs a set)."],
    visualize: [{ slug: "remove-duplicates", input: "array", note: "Watch r scan and w write, with the unique prefix growing." }],
    solution: {
      code: `function solve(nums) {
  if (nums.length === 0) return [];
  let w = 1;
  for (let r = 1; r < nums.length; r++) {
    if (nums[r] !== nums[w - 1]) nums[w++] = nums[r];
  }
  return nums.slice(0, w);              // the first k = w elements are the unique values
}`,
      tests: [
        { args: [[1, 1, 2]], expected: [1, 2] },
        { args: [[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]], expected: [0, 1, 2, 3, 4] },
        { args: [[1]], expected: [1] },
        { args: [[]], expected: [] },
        { args: [[1, 2, 3]], expected: [1, 2, 3] },
        { args: [[7, 7, 7]], expected: [7] },
      ],
    },
  },
  {
    slug: "remove-element",
    title: "Remove Element",
    kind: "coding",
    topic: "two-pointers",
    difficulty: "easy",
    pattern: "Read / write pointers",
    summary: "Remove all occurrences of a value in place.",
    statement:
      "Given an integer array nums and an integer val, remove all occurrences of val in place. The order of the remaining elements may be kept. Return the remaining elements (their count is k; the first k positions must hold them).",
    examples: [
      { input: "nums = [3,2,2,3], val = 3", output: "k = 2, nums = [2,2,_,_]" },
      { input: "nums = [0,1,2,2,3,0,4,2], val = 2", output: "k = 5, nums = [0,1,3,0,4,_,_,_]" },
    ],
    hints: [
      "Treat it as “keep everything that is not val”.",
      "Use a write pointer for the next kept slot and a read pointer for scanning.",
    ],
    approach: [
      "For each element at r, if it is not val copy it to nums[w] and advance w.",
      "At the end the first w elements are the answer. Order is preserved. If few elements equal val, swapping with the last element reduces writes.",
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    pitfalls: ["Deleting while iterating (splice in a loop) is O(n²) and skips elements."],
    followUps: ["Minimise the number of writes when val is rare."],
    visualize: [{ slug: "remove-duplicates", note: "The same read/write pointer pattern with a different keep rule." }],
    solution: {
      code: `function solve(nums, val) {
  let w = 0;
  for (let r = 0; r < nums.length; r++) {
    if (nums[r] !== val) nums[w++] = nums[r];
  }
  return nums.slice(0, w);
}`,
      tests: [
        { args: [[3, 2, 2, 3], 3], expected: [2, 2] },
        { args: [[0, 1, 2, 2, 3, 0, 4, 2], 2], expected: [0, 1, 3, 0, 4] },
        { args: [[], 0], expected: [] },
        { args: [[1], 1], expected: [] },
        { args: [[1, 2, 3], 9], expected: [1, 2, 3] },
      ],
    },
  },
  {
    slug: "move-zeroes",
    title: "Move Zeroes",
    kind: "coding",
    topic: "two-pointers",
    difficulty: "easy",
    pattern: "Read / write pointers",
    summary: "Move all zeroes to the end while keeping the order of the others.",
    statement:
      "Given an integer array nums, move all 0s to the end while maintaining the relative order of the non-zero elements. Do it in place without making a copy of the array.",
    examples: [
      { input: "nums = [0,1,0,3,12]", output: "[1,3,12,0,0]" },
      { input: "nums = [0]", output: "[0]" },
    ],
    hints: [
      "Think of it as stable partitioning: non-zeros first, zeros after.",
      "Keep a write pointer w at the next slot that should receive a non-zero.",
      "Swap nums[w] and nums[r] when nums[r] is non-zero, so zeros are pushed back without a second pass.",
    ],
    approach: [
      "Scan with r. Whenever nums[r] is non-zero, swap it with nums[w] and advance w.",
      "Everything before w is non-zero in original order; everything between w and r is zero.",
      "One pass, O(1) space, and the number of writes is minimised.",
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    pitfalls: ["Swapping an element with itself is harmless but skipping the check does needless writes.", "Filling zeros in a second loop is also valid but does two passes."],
    followUps: ["Do it with the minimum number of writes.", "Move all instances of a given value to the end."],
    visualize: [{ slug: "dutch-national-flag", note: "Partitioning into zones with pointers is the same family of techniques." }],
    solution: {
      code: `function solve(nums) {
  let w = 0;
  for (let r = 0; r < nums.length; r++) {
    if (nums[r] !== 0) {
      [nums[w], nums[r]] = [nums[r], nums[w]];
      w++;
    }
  }
  return nums;
}`,
      tests: [
        { args: [[0, 1, 0, 3, 12]], expected: [1, 3, 12, 0, 0] },
        { args: [[0]], expected: [0] },
        { args: [[1, 2]], expected: [1, 2] },
        { args: [[0, 0, 1]], expected: [1, 0, 0] },
        { args: [[]], expected: [] },
      ],
    },
  },
  {
    slug: "valid-palindrome",
    title: "Valid Palindrome",
    kind: "coding",
    topic: "two-pointers",
    difficulty: "easy",
    pattern: "Two pointers (opposite ends)",
    summary: "Check a phrase is a palindrome, ignoring case and non-alphanumeric characters.",
    statement:
      "A phrase is a palindrome if, after converting uppercase letters to lowercase and removing all non-alphanumeric characters, it reads the same forward and backward. Given a string s, return true if it is a palindrome.",
    examples: [
      { input: 's = "A man, a plan, a canal: Panama"', output: "true" },
      { input: 's = "race a car"', output: "false" },
    ],
    hints: [
      "Building a cleaned copy and reversing it works in O(n) space. Can you check in place?",
      "Compare characters from both ends moving inward.",
      "Skip characters that are not letters or digits before comparing.",
    ],
    approach: [
      "Place l at the start and r at the end. Advance l while s[l] is not alphanumeric; retreat r likewise.",
      "Compare the two characters case-insensitively. A mismatch means false.",
      "When the pointers cross, return true.",
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    pitfalls: ["Treating underscore as alphanumeric (it is not).", "An empty or all-punctuation string is a palindrome (true)."],
    followUps: ["Valid Palindrome II: you may delete at most one character."],
    visualize: [{ slug: "two-sum-sorted", note: "Two pointers moving inward from both ends, one comparison per step." }],
    solution: {
      code: `function solve(s) {
  const isAlnum = (c) => /[a-z0-9]/i.test(c);
  let l = 0, r = s.length - 1;
  while (l < r) {
    while (l < r && !isAlnum(s[l])) l++;
    while (l < r && !isAlnum(s[r])) r--;
    if (s[l].toLowerCase() !== s[r].toLowerCase()) return false;
    l++; r--;
  }
  return true;
}`,
      tests: [
        { args: ["A man, a plan, a canal: Panama"], expected: true },
        { args: ["race a car"], expected: false },
        { args: [" "], expected: true },
        { args: ["0P"], expected: false },
        { args: ["ab_a"], expected: true },
        { args: [""], expected: true },
      ],
    },
  },
  {
    slug: "trapping-rain-water",
    title: "Trapping Rain Water",
    kind: "coding",
    topic: "two-pointers",
    difficulty: "hard",
    pattern: "Two pointers with running maxima",
    summary: "Compute how much rain water an elevation map can trap.",
    statement:
      "Given n non-negative integers representing an elevation map where each bar has width 1, compute how much water it can trap after raining.",
    examples: [
      { input: "height = [0,1,0,2,1,0,1,3,2,1,2,1]", output: "6" },
      { input: "height = [4,2,0,3,2,5]", output: "9" },
    ],
    hints: [
      "Water above bar i is min(maxLeft(i), maxRight(i)) − height[i]. Precomputing both maxima uses O(n) space.",
      "You only need the smaller of the two maxima. If the left maximum is smaller, the right side cannot limit it.",
      "Move the pointer on the side with the smaller current height, updating that side's running maximum.",
    ],
    approach: [
      "Keep l, r and running maxima leftMax, rightMax.",
      "If height[l] < height[r]: update leftMax with height[l] and add leftMax − height[l]; l++. Otherwise do the mirror on the right.",
      "The side with the smaller bar is bounded by its own maximum, so its water level is known without seeing the whole array.",
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    pitfalls: ["Adding water before updating the running maximum can produce negative values.", "Comparing the maxima instead of the current heights breaks the invariant."],
    followUps: ["Trapping Rain Water II (2D, uses a priority queue).", "Solve it with a monotonic stack."],
    visualize: [{ slug: "two-sum-sorted", note: "Another “move the smaller side” two-pointer argument." }],
    solution: {
      code: `function solve(height) {
  let l = 0, r = height.length - 1, leftMax = 0, rightMax = 0, water = 0;
  while (l < r) {
    if (height[l] < height[r]) {
      leftMax = Math.max(leftMax, height[l]);
      water += leftMax - height[l];
      l++;
    } else {
      rightMax = Math.max(rightMax, height[r]);
      water += rightMax - height[r];
      r--;
    }
  }
  return water;
}`,
      tests: [
        { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6 },
        { args: [[4, 2, 0, 3, 2, 5]], expected: 9 },
        { args: [[]], expected: 0 },
        { args: [[3]], expected: 0 },
        { args: [[2, 0, 2]], expected: 2 },
        { args: [[5, 4, 3, 2, 1]], expected: 0 },
      ],
    },
  },
  {
    slug: "rotate-array",
    title: "Rotate Array",
    kind: "coding",
    topic: "two-pointers",
    difficulty: "medium",
    pattern: "Three reversals",
    summary: "Rotate an array right by k steps in place.",
    statement:
      "Given an integer array nums, rotate it to the right by k steps, where k is non-negative. Try to do it in place with O(1) extra space.",
    examples: [
      { input: "nums = [1,2,3,4,5,6,7], k = 3", output: "[5,6,7,1,2,3,4]" },
      { input: "nums = [-1,-100,3,99], k = 2", output: "[3,99,-1,-100]" },
    ],
    hints: [
      "A copy into a new array at index (i + k) % n is easy but uses O(n) space.",
      "Reversing the whole array moves the last k elements to the front, but in the wrong order.",
      "Reverse everything, then reverse the first k and the remaining n − k separately.",
    ],
    approach: [
      "Normalise k = k % n (rotating by n is a no-op).",
      "reverse(0, n − 1), then reverse(0, k − 1), then reverse(k, n − 1).",
      "Three linear passes with two pointers each: O(n) time and O(1) space.",
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    pitfalls: ["Forgetting k % n, which breaks when k > n.", "Dividing by zero for an empty array when taking k % n."],
    followUps: ["Rotate left instead.", "Cyclic replacement: how many cycles are there? (gcd(n, k))"],
    visualize: [{ slug: "rotate-array", input: "array-k", note: "Three reversals, one swap at a time, with the active range highlighted." }],
    solution: {
      code: `function solve(nums, k) {
  const n = nums.length;
  if (n === 0) return nums;
  k %= n;
  const reverse = (i, j) => {
    while (i < j) { [nums[i], nums[j]] = [nums[j], nums[i]]; i++; j--; }
  };
  reverse(0, n - 1);
  reverse(0, k - 1);
  reverse(k, n - 1);
  return nums;
}`,
      tests: [
        { args: [[1, 2, 3, 4, 5, 6, 7], 3], expected: [5, 6, 7, 1, 2, 3, 4] },
        { args: [[-1, -100, 3, 99], 2], expected: [3, 99, -1, -100] },
        { args: [[1, 2], 5], expected: [2, 1] },
        { args: [[1], 0], expected: [1] },
        { args: [[], 3], expected: [] },
        { args: [[1, 2, 3], 3], expected: [1, 2, 3] },
      ],
    },
  },
];
