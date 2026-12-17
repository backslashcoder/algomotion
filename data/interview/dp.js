/** Interview questions: recursion, memoization and dynamic programming. */
export const dpQuestions = [
  {
    slug: "climbing-stairs",
    title: "Climbing Stairs",
    kind: "coding",
    topic: "dynamic-programming",
    difficulty: "easy",
    pattern: "1D DP (Fibonacci recurrence)",
    summary: "Count the ways to climb n stairs taking 1 or 2 steps at a time.",
    statement:
      "You are climbing a staircase with n steps. Each time you can climb 1 or 2 steps. Return the number of distinct ways to reach the top.",
    examples: [
      { input: "n = 3", output: "3", note: "1+1+1, 1+2, 2+1" },
      { input: "n = 5", output: "8" },
    ],
    hints: [
      "How can you arrive at step n? From which steps?",
      "ways(n) = ways(n-1) + ways(n-2). Does that look familiar?",
      "You only ever need the last two values.",
    ],
    approach: [
      "The last move was either 1 step from n-1 or 2 steps from n-2, so ways(n) = ways(n-1) + ways(n-2).",
      "Naive recursion repeats work exponentially; memoization or a bottom-up loop makes it linear.",
      "Keep just two variables: O(n) time, O(1) space.",
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    pitfalls: ["Plain recursion without memoization is O(2^n).", "Wrong base cases (ways(0) = 1, ways(1) = 1).", "Using an array when two variables are enough."],
    followUps: ["Allow 1, 2 or 3 steps.", "Some steps are broken.", "Min cost climbing stairs."],
    visualize: [
      { slug: "fibonacci-recursion", note: "The call tree shows the same subproblems recomputed again and again." },
      { slug: "fibonacci-memoization", note: "With a memo table every subproblem is solved once." },
    ],
    solution: {
      code: `function solve(n) {
  let prev = 1; // ways to reach step 0
  let curr = 1; // ways to reach step 1
  for (let i = 2; i <= n; i++) {
    [prev, curr] = [curr, prev + curr];
  }
  return curr;
}`,
      tests: [
        { args: [1], expected: 1 },
        { args: [2], expected: 2 },
        { args: [3], expected: 3 },
        { args: [5], expected: 8 },
        { args: [10], expected: 89 },
        { args: [45], expected: 1836311903 },
      ],
    },
  },
  {
    slug: "house-robber",
    title: "House Robber",
    kind: "coding",
    topic: "dynamic-programming",
    difficulty: "medium",
    pattern: "1D DP: take or skip",
    summary: "Maximise the money from a row of houses without robbing two neighbours.",
    statement:
      "You are given an array nums where nums[i] is the money in house i. You cannot rob two adjacent houses. Return the maximum amount you can rob.",
    examples: [
      { input: "nums = [1,2,3,1]", output: "4", note: "Rob houses 0 and 2." },
      { input: "nums = [2,7,9,3,1]", output: "12" },
    ],
    hints: [
      "For each house you either rob it or skip it.",
      "If you rob house i, what is the last house you could have robbed?",
      "best(i) = max(best(i-1), best(i-2) + nums[i]).",
    ],
    approach: [
      "Let best(i) be the maximum using the first i houses.",
      "Skip house i: best(i-1). Rob it: best(i-2) + nums[i]. Take the larger.",
      "Only the previous two values are needed: O(n) time, O(1) space.",
    ],
    complexity: { time: "O(n)", space: "O(1)" },
    pitfalls: ["Greedy (take the largest, then neighbours) fails: [2,1,1,2] needs 2 + 2.", "Mishandling an empty array or a single house.", "Alternating houses only works for some inputs."],
    followUps: ["House Robber II: the houses form a circle.", "House Robber III: houses form a tree.", "Delete and Earn."],
    visualize: [{ slug: "fibonacci-memoization", note: "Same shape as Fibonacci: each state depends on the previous two." }],
    solution: {
      code: `function solve(nums) {
  let skip = 0;  // best up to the previous house
  let take = 0;  // best up to the house before that, plus this one
  for (const money of nums) {
    [skip, take] = [Math.max(skip, take), skip + money];
  }
  return Math.max(skip, take);
}`,
      tests: [
        { args: [[1, 2, 3, 1]], expected: 4 },
        { args: [[2, 7, 9, 3, 1]], expected: 12 },
        { args: [[]], expected: 0 },
        { args: [[5]], expected: 5 },
        { args: [[2, 1, 1, 2]], expected: 4 },
        { args: [[10, 1, 1, 10]], expected: 20 },
      ],
    },
  },
  {
    slug: "coin-change",
    title: "Coin Change",
    kind: "coding",
    topic: "dynamic-programming",
    difficulty: "medium",
    pattern: "Unbounded knapsack (min coins)",
    summary: "Find the fewest coins that add up to an amount, or report that it is impossible.",
    statement:
      "Given coin denominations and a target amount, return the fewest coins needed to make that amount, or -1 if it cannot be made. You have an unlimited supply of each coin.",
    examples: [
      { input: "coins = [1,2,5], amount = 11", output: "3", note: "5 + 5 + 1" },
      { input: "coins = [2], amount = 3", output: "-1" },
    ],
    hints: [
      "Greedy (largest coin first) fails for some denominations. Try [1,3,4] with amount 6.",
      "Define best(a) as the fewest coins for amount a.",
      "best(a) = 1 + min(best(a - coin)) over coins that fit.",
    ],
    approach: [
      "dp[0] = 0 and every other entry starts at Infinity (unreachable).",
      "For each amount a from 1 to target and each coin c <= a: dp[a] = min(dp[a], dp[a-c] + 1).",
      "If dp[target] is still Infinity return -1. O(amount × coins) time, O(amount) space.",
    ],
    complexity: { time: "O(amount × coins)", space: "O(amount)" },
    pitfalls: ["Greedy is wrong for general coin systems.", "Using 0 or a large finite number instead of Infinity for unreachable.", "Forgetting amount 0 needs 0 coins."],
    followUps: ["Coin Change II: count the combinations.", "Reconstruct which coins were used.", "Limited supply of each coin."],
    visualize: [{ slug: "knapsack-01", note: "Same table-filling idea; here each coin can be reused (unbounded)." }],
    solution: {
      code: `function solve(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
      tests: [
        { args: [[1, 2, 5], 11], expected: 3 },
        { args: [[2], 3], expected: -1 },
        { args: [[1], 0], expected: 0 },
        { args: [[1, 3, 4], 6], expected: 2 },
        { args: [[2, 5, 10, 1], 27], expected: 4 },
        { args: [[186, 419, 83, 408], 6249], expected: 20 },
      ],
    },
  },
  {
    slug: "longest-increasing-subsequence",
    title: "Longest Increasing Subsequence",
    kind: "coding",
    topic: "dynamic-programming",
    difficulty: "medium",
    pattern: "Patience sorting with binary search (or O(n²) DP)",
    summary: "Find the length of the longest strictly increasing subsequence in O(n log n).",
    statement:
      "Given an integer array nums, return the length of the longest strictly increasing subsequence. A subsequence keeps the original order but may skip elements.",
    examples: [
      { input: "nums = [10,9,2,5,3,7,101,18]", output: "4", note: "For example 2, 3, 7, 101." },
      { input: "nums = [7,7,7]", output: "1" },
    ],
    hints: [
      "A simple DP: len[i] = 1 + max(len[j]) for j < i with nums[j] < nums[i]. That is O(n²).",
      "Keep `tails[k]`, the smallest possible tail of an increasing subsequence of length k+1.",
      "tails is always sorted, so you can place each number with a binary search.",
    ],
    approach: [
      "For each x: find the first index in tails with tails[idx] >= x (lower bound).",
      "If idx equals tails.length, x extends the longest subsequence: push it. Otherwise replace tails[idx] with x.",
      "The length of tails at the end is the answer (tails itself is not necessarily a valid subsequence). O(n log n).",
    ],
    complexity: { time: "O(n log n)", space: "O(n)" },
    pitfalls: ["Using upper bound, which allows equal values (non-strict).", "Treating `tails` as the actual subsequence.", "Confusing subsequence with subarray."],
    followUps: ["Reconstruct one longest subsequence.", "Count the number of longest increasing subsequences.", "Russian Doll Envelopes."],
    visualize: [{ slug: "lower-bound", note: "Each element is placed with exactly the lower-bound search shown here." }],
    solution: {
      code: `function solve(nums) {
  const tails = [];
  for (const x of nums) {
    let lo = 0, hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    tails[lo] = x;
  }
  return tails.length;
}`,
      tests: [
        { args: [[10, 9, 2, 5, 3, 7, 101, 18]], expected: 4 },
        { args: [[0, 1, 0, 3, 2, 3]], expected: 4 },
        { args: [[7, 7, 7]], expected: 1 },
        { args: [[]], expected: 0 },
        { args: [[1, 3, 6, 7, 9, 4, 10, 5, 6]], expected: 6 },
        { args: [[5, 4, 3, 2, 1]], expected: 1 },
      ],
    },
  },
  {
    slug: "longest-common-subsequence",
    title: "Longest Common Subsequence",
    kind: "coding",
    topic: "dynamic-programming",
    difficulty: "medium",
    pattern: "2D DP over two strings",
    summary: "Find the length of the longest sequence of characters appearing in order in both strings.",
    statement:
      "Given two strings a and b, return the length of their longest common subsequence: the longest sequence of characters that appears in both, in the same order but not necessarily contiguously.",
    examples: [
      { input: 'a = "abcde", b = "ace"', output: "3" },
      { input: 'a = "abc", b = "def"', output: "0" },
    ],
    hints: [
      "Compare the last characters of the two strings.",
      "If they match, that character extends the LCS of both shorter prefixes.",
      "If not, drop the last character of one string or the other and take the better result.",
    ],
    approach: [
      "dp[i][j] = LCS length of a[0..i) and b[0..j). The first row and column are 0.",
      "If a[i-1] === b[j-1]: dp[i][j] = dp[i-1][j-1] + 1. Otherwise dp[i][j] = max(dp[i-1][j], dp[i][j-1]).",
      "Answer is dp[m][n]. O(m·n) time; keep only two rows to cut space to O(n).",
    ],
    complexity: { time: "O(m·n)", space: "O(m·n), or O(min(m, n)) with two rows" },
    pitfalls: ["Confusing subsequence with substring.", "Off-by-one between string indices and table indices.", "Using greedy matching, which gives wrong answers."],
    followUps: ["Print one actual LCS.", "Shortest common supersequence.", "Edit distance is a close cousin."],
    visualize: [{ slug: "longest-common-subsequence", note: "Watch the table fill and the traceback recover the subsequence." }],
    solution: {
      code: `function solve(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[m][n];
}`,
      tests: [
        { args: ["abcde", "ace"], expected: 3 },
        { args: ["abc", "abc"], expected: 3 },
        { args: ["abc", "def"], expected: 0 },
        { args: ["", "a"], expected: 0 },
        { args: ["AGGTAB", "GXTXAYB"], expected: 4 },
        { args: ["bl", "yby"], expected: 1 },
      ],
    },
  },
  {
    slug: "edit-distance",
    title: "Edit Distance",
    kind: "coding",
    topic: "dynamic-programming",
    difficulty: "hard",
    pattern: "2D DP: insert, delete, replace",
    summary: "Compute the minimum number of single-character edits that turn one word into another.",
    statement:
      "Given two strings a and b, return the minimum number of operations to convert a into b. Allowed operations on a: insert a character, delete a character, or replace a character.",
    examples: [
      { input: 'a = "horse", b = "ros"', output: "3", note: "horse -> rorse -> rose -> ros" },
      { input: 'a = "intention", b = "execution"', output: "5" },
    ],
    hints: [
      "Look at the last characters. If they are equal, you can ignore both.",
      "Otherwise you must perform one operation. What are the three choices, and which smaller problems do they leave?",
      "dp[i][j] is the distance between the first i characters of a and the first j of b.",
    ],
    approach: [
      "Base cases: dp[i][0] = i (delete everything) and dp[0][j] = j (insert everything).",
      "If a[i-1] === b[j-1]: dp[i][j] = dp[i-1][j-1]. Otherwise 1 + min(delete dp[i-1][j], insert dp[i][j-1], replace dp[i-1][j-1]).",
      "Answer is dp[m][n]. O(m·n) time and space (two rows reduce space).",
    ],
    complexity: { time: "O(m·n)", space: "O(m·n), or O(n) with two rows" },
    pitfalls: ["Forgetting the base cases for an empty string.", "Mixing up which neighbour corresponds to insert versus delete.", "Charging 1 for a replace of equal characters."],
    followUps: ["Return the sequence of operations.", "One Edit Distance (check in O(n)).", "Different costs per operation."],
    visualize: [{ slug: "edit-distance", note: "The table shows each cell reading its three neighbours, then the traceback lists the edits." }],
    solution: {
      code: `function solve(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) => {
    const row = new Array(n + 1).fill(0);
    row[0] = i;
    return row;
  });
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}`,
      tests: [
        { args: ["horse", "ros"], expected: 3 },
        { args: ["intention", "execution"], expected: 5 },
        { args: ["", "abc"], expected: 3 },
        { args: ["abc", "abc"], expected: 0 },
        { args: ["kitten", "sitting"], expected: 3 },
        { args: ["abc", ""], expected: 3 },
      ],
    },
  },
  {
    slug: "partition-equal-subset-sum",
    title: "Partition Equal Subset Sum",
    kind: "coding",
    topic: "dynamic-programming",
    difficulty: "medium",
    pattern: "0/1 knapsack (subset sum)",
    summary: "Decide whether an array can be split into two subsets with equal sums.",
    statement:
      "Given an array of positive integers nums, return true if you can partition it into two subsets whose sums are equal.",
    examples: [
      { input: "nums = [1,5,11,5]", output: "true", note: "[1,5,5] and [11]" },
      { input: "nums = [1,2,3,5]", output: "false" },
    ],
    hints: [
      "If the total is odd, it is impossible.",
      "Otherwise you need a subset that sums to total / 2.",
      "That is subset sum: for each number, you either take it or skip it.",
    ],
    approach: [
      "Let target = total / 2. Use a boolean array reach[0..target], with reach[0] = true.",
      "For each number x, iterate sums from target down to x: reach[s] = reach[s] || reach[s-x]. Going downwards stops x being used twice.",
      "Return reach[target]. O(n × target) time, O(target) space.",
    ],
    complexity: { time: "O(n × sum)", space: "O(sum)" },
    pitfalls: ["Iterating sums upward reuses the same number (an unbounded knapsack).", "Forgetting the odd-total early exit.", "Trying all 2^n subsets."],
    followUps: ["Target Sum (assign + or - signs).", "Minimise the difference between the two subsets.", "Use a bitset for speed."],
    visualize: [{ slug: "knapsack-01", note: "Same take-or-skip table, with weights as numbers and capacity as the target sum." }],
    solution: {
      code: `function solve(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2 !== 0) return false;
  const target = total / 2;
  const reach = new Array(target + 1).fill(false);
  reach[0] = true;
  for (const x of nums) {
    for (let s = target; s >= x; s--) {
      if (reach[s - x]) reach[s] = true;
    }
  }
  return reach[target];
}`,
      tests: [
        { args: [[1, 5, 11, 5]], expected: true },
        { args: [[1, 2, 3, 5]], expected: false },
        { args: [[2, 2]], expected: true },
        { args: [[1]], expected: false },
        { args: [[3, 3, 3, 4, 5]], expected: true },
        { args: [[1, 2, 5]], expected: false },
      ],
    },
  },
  {
    slug: "n-queens-count",
    title: "N-Queens: Count the Solutions",
    kind: "coding",
    topic: "dynamic-programming",
    difficulty: "hard",
    pattern: "Backtracking with column and diagonal sets",
    summary: "Count the ways to place n queens on an n × n board so none attack each other.",
    statement:
      "Given n, return the number of distinct ways to place n queens on an n × n chessboard so that no two queens attack each other (same row, column or diagonal).",
    examples: [
      { input: "n = 4", output: "2" },
      { input: "n = 1", output: "1" },
    ],
    hints: [
      "Place one queen per row. Then you only choose a column for each row.",
      "Which columns and diagonals are already taken by the queens above?",
      "A cell (r, c) lies on diagonal r - c and anti-diagonal r + c. Track them in sets.",
    ],
    approach: [
      "Recurse row by row. For row r, try every column c not in `cols`, `diag` (r - c) or `anti` (r + c).",
      "Place the queen by adding c, r - c and r + c to the sets, recurse to row r + 1, then remove them (backtrack).",
      "When r reaches n, count one solution. Constant-time conflict checks make it fast enough for n up to about 12.",
    ],
    complexity: { time: "O(n!) in the worst case, pruned heavily", space: "O(n)" },
    pitfalls: ["Checking conflicts by scanning the whole board each time.", "Forgetting to undo the placement after returning.", "Using the same index for both diagonal directions."],
    followUps: ["Return the boards themselves.", "Use bitmasks for a big speed-up.", "Exploit symmetry to halve the work."],
    visualize: [{ slug: "n-queens", note: "Watch queens being tried, attacked cells highlighted and dead ends backtracked." }],
    solution: {
      code: `function solve(n) {
  const cols = new Set(), diag = new Set(), anti = new Set();
  function place(r) {
    if (r === n) return 1;
    let count = 0;
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || diag.has(r - c) || anti.has(r + c)) continue;
      cols.add(c); diag.add(r - c); anti.add(r + c);
      count += place(r + 1);
      cols.delete(c); diag.delete(r - c); anti.delete(r + c);
    }
    return count;
  }
  return place(0);
}`,
      tests: [
        { args: [1], expected: 1 },
        { args: [2], expected: 0 },
        { args: [3], expected: 0 },
        { args: [4], expected: 2 },
        { args: [5], expected: 10 },
        { args: [6], expected: 4 },
        { args: [8], expected: 92 },
      ],
    },
  },
  {
    slug: "unique-paths",
    title: "Unique Paths",
    kind: "coding",
    topic: "dynamic-programming",
    difficulty: "medium",
    pattern: "Grid DP",
    summary: "Count the routes from the top-left to the bottom-right of a grid moving only right or down.",
    statement:
      "A robot starts at the top-left cell of an m × n grid and can only move right or down. Return the number of distinct paths to the bottom-right cell.",
    examples: [
      { input: "m = 3, n = 7", output: "28" },
      { input: "m = 3, n = 2", output: "3" },
    ],
    hints: [
      "Which two cells can you arrive at a cell from?",
      "paths(r, c) = paths(r-1, c) + paths(r, c-1).",
      "A single row or a single column has exactly one path.",
    ],
    approach: [
      "Fill a table where every cell in the first row and column is 1.",
      "Every other cell is the sum of the cell above and the cell to its left.",
      "Keep one row and update it in place: O(m·n) time, O(n) space. (A closed form also exists: C(m+n-2, m-1).)",
    ],
    complexity: { time: "O(m·n)", space: "O(n)" },
    pitfalls: ["Plain recursion repeats subproblems exponentially.", "Initialising the first row and column to 0.", "Overflow for large grids with the closed form if you compute factorials."],
    followUps: ["Unique Paths II with obstacles.", "Minimum path sum.", "Derive the combinatorial formula."],
    visualize: [{ slug: "longest-common-subsequence", note: "Another grid DP: each cell depends on its top and left neighbours." }],
    solution: {
      code: `function solve(m, n) {
  const row = new Array(n).fill(1);
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      row[c] += row[c - 1];
    }
  }
  return row[n - 1];
}`,
      tests: [
        { args: [3, 7], expected: 28 },
        { args: [3, 2], expected: 3 },
        { args: [1, 1], expected: 1 },
        { args: [7, 3], expected: 28 },
        { args: [10, 10], expected: 48620 },
        { args: [1, 5], expected: 1 },
      ],
    },
  },
  {
    slug: "memoization-vs-tabulation",
    title: "Memoization versus tabulation: what is the difference?",
    kind: "concept",
    topic: "dynamic-programming",
    difficulty: "medium",
    pattern: "Dynamic programming styles",
    summary: "Explain top-down memoization and bottom-up tabulation, and when dynamic programming applies at all.",
    answer: {
      short:
        "Dynamic programming applies when a problem has overlapping subproblems and optimal substructure. Memoization (top-down) writes the natural recursion and caches results; tabulation (bottom-up) fills a table in dependency order. Both turn exponential recursion into polynomial time.",
      points: [
        "Overlapping subproblems: the same smaller problem is needed many times (Fibonacci's call tree shows this clearly).",
        "Optimal substructure: the best answer is built from best answers to smaller problems.",
        "Memoization only computes states that are actually reached, and is easiest to write from the recurrence, but recursion depth can overflow the stack.",
        "Tabulation has no recursion and makes space optimisation easy (keep only the last row or two values).",
        "To design a DP: define the state, write the recurrence, set base cases, choose an order, and read off the answer.",
        "If subproblems do not overlap (merge sort), it is plain divide and conquer, not DP.",
      ],
    },
    followUps: ["Convert a memoized solution to a table, then shrink its space.", "When is greedy enough instead of DP?", "What is the state in Knapsack, LCS and Edit Distance?"],
    visualize: [
      { slug: "fibonacci-recursion", note: "The call tree makes the repeated subproblems obvious." },
      { slug: "fibonacci-memoization", note: "Cached calls turn the tree into a thin chain." },
      { slug: "knapsack-01", note: "A bottom-up table where each cell reads earlier cells." },
    ],
  },
];
