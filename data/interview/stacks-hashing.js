/** Interview questions: stacks, monotonic stacks and hash tables. */
export const stackHashQuestions = [
  {
    slug: "valid-parentheses",
    title: "Valid Parentheses",
    kind: "coding",
    topic: "stacks-hashing",
    difficulty: "easy",
    pattern: "Stack of open brackets",
    summary: "Check that every bracket in a string is closed by the right type, in the right order.",
    statement:
      "Given a string containing only the characters ( ) [ ] { }, return true if every open bracket is closed by the same type of bracket and in the correct order.",
    examples: [
      { input: 's = "()[]{}"', output: "true" },
      { input: 's = "([)]"', output: "false" },
    ],
    hints: [
      "The most recently opened bracket must be the first one closed. Which data structure behaves like that?",
      "Push opening brackets. What should you do on a closing bracket?",
      "What must be true about the stack at the very end?",
    ],
    approach: [
      "Scan left to right. Push each opening bracket.",
      "On a closing bracket, the stack must be non-empty and its top must be the matching opener; pop it. Otherwise return false.",
      "At the end the stack must be empty. O(n) time, O(n) space.",
    ],
    complexity: { time: "O(n)", space: "O(n)" },
    pitfalls: ["Popping from an empty stack.", "Forgetting to check the stack is empty at the end ('((' is invalid).", "Only counting brackets, which accepts '([)]'."],
    followUps: ["Minimum additions to make it valid.", "Longest valid parentheses substring.", "Generate all valid combinations of n pairs."],
    visualize: [{ slug: "valid-parentheses", note: "Watch the stack grow on openers and shrink on matching closers." }],
    solution: {
      code: `function solve(s) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of s) {
    if (ch === "(" || ch === "[" || ch === "{") stack.push(ch);
    else if (stack.pop() !== pairs[ch]) return false;
  }
  return stack.length === 0;
}`,
      tests: [
        { args: ["()"], expected: true },
        { args: ["()[]{}"], expected: true },
        { args: ["(]"], expected: false },
        { args: ["([)]"], expected: false },
        { args: ["{[]}"], expected: true },
        { args: [""], expected: true },
        { args: ["("], expected: false },
        { args: ["))"], expected: false },
      ],
    },
  },
  {
    slug: "daily-temperatures",
    title: "Daily Temperatures",
    kind: "coding",
    topic: "stacks-hashing",
    difficulty: "medium",
    pattern: "Monotonic decreasing stack",
    summary: "For each day, find how many days until a warmer one, in a single pass.",
    statement:
      "Given an array of daily temperatures, return an array where answer[i] is the number of days after day i until a warmer temperature. If there is none, answer[i] = 0.",
    examples: [
      { input: "temps = [73,74,75,71,69,72,76,73]", output: "[1,1,4,2,1,1,0,0]" },
      { input: "temps = [30,40,50,60]", output: "[1,1,1,0]" },
    ],
    hints: [
      "The brute force checks every later day for each day: O(n²).",
      "Which days are still waiting for a warmer day as you scan forward?",
      "Keep their indices on a stack. When a warmer day arrives, resolve the ones it beats.",
    ],
    approach: [
      "Keep a stack of indices whose temperatures are non-increasing from bottom to top (days still waiting).",
      "For each day i, while the stack top is colder than temps[i], pop it and set answer[top] = i - top.",
      "Push i. Each index is pushed and popped once: O(n).",
    ],
    complexity: { time: "O(n)", space: "O(n)" },
    pitfalls: ["Storing temperatures instead of indices (you need the distance).", "Using >= instead of > so equal temperatures are resolved wrongly.", "Not leaving 0 for days that never see a warmer one."],
    followUps: ["Next Greater Element II (circular array).", "Largest Rectangle in Histogram.", "Online stock span."],
    visualize: [{ slug: "next-greater-element", note: "Same monotonic stack: waiting items are popped when a bigger one arrives." }],
    solution: {
      code: `function solve(temps) {
  const answer = new Array(temps.length).fill(0);
  const stack = []; // indices waiting for a warmer day
  for (let i = 0; i < temps.length; i++) {
    while (stack.length > 0 && temps[stack[stack.length - 1]] < temps[i]) {
      const j = stack.pop();
      answer[j] = i - j;
    }
    stack.push(i);
  }
  return answer;
}`,
      tests: [
        { args: [[73, 74, 75, 71, 69, 72, 76, 73]], expected: [1, 1, 4, 2, 1, 1, 0, 0] },
        { args: [[30, 40, 50, 60]], expected: [1, 1, 1, 0] },
        { args: [[30, 60, 90]], expected: [1, 1, 0] },
        { args: [[50]], expected: [0] },
        { args: [[]], expected: [] },
        { args: [[70, 70, 70]], expected: [0, 0, 0] },
        { args: [[90, 80, 70]], expected: [0, 0, 0] },
      ],
    },
  },
  {
    slug: "evaluate-reverse-polish-notation",
    title: "Evaluate Reverse Polish Notation",
    kind: "coding",
    topic: "stacks-hashing",
    difficulty: "medium",
    pattern: "Operand stack",
    summary: "Evaluate a postfix expression with a stack of numbers.",
    statement:
      'Evaluate an arithmetic expression in Reverse Polish Notation. Valid operators are +, -, * and /. Division truncates toward zero. The input is an array of string tokens; the expression is always valid.',
    examples: [
      { input: 'tokens = ["2","1","+","3","*"]', output: "9", note: "(2 + 1) * 3" },
      { input: 'tokens = ["4","13","5","/","+"]', output: "6", note: "4 + (13 / 5)" },
    ],
    hints: [
      "In postfix, an operator applies to the two values just before it.",
      "Push numbers. What do you do when you see an operator?",
      "Mind the operand order for - and /: the earlier value is on the left.",
    ],
    approach: [
      "Scan tokens. Push numbers onto the stack.",
      "For an operator, pop b then a, compute a op b, push the result.",
      "The single value left is the answer. Use Math.trunc for division. O(n) time and space.",
    ],
    complexity: { time: "O(n)", space: "O(n)" },
    pitfalls: ["Swapping the operands of - and /.", "Math.floor instead of truncation toward zero for negative quotients.", "Treating '-11' (a number) as an operator."],
    followUps: ["Convert infix to postfix (shunting-yard).", "Basic Calculator with parentheses.", "Validate the expression instead of assuming it is valid."],
    visualize: [{ slug: "valid-parentheses", note: "Another stack-driven scan: push on one kind of token, pop on another." }],
    solution: {
      code: `function solve(tokens) {
  const ops = {
    "+": (a, b) => a + b,
    "-": (a, b) => a - b,
    "*": (a, b) => a * b,
    "/": (a, b) => Math.trunc(a / b),
  };
  const stack = [];
  for (const token of tokens) {
    if (token in ops) {
      const b = stack.pop();
      const a = stack.pop();
      stack.push(ops[token](a, b));
    } else {
      stack.push(Number(token));
    }
  }
  return stack[0];
}`,
      tests: [
        { args: [["2", "1", "+", "3", "*"]], expected: 9 },
        { args: [["4", "13", "5", "/", "+"]], expected: 6 },
        { args: [["10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"]], expected: 22 },
        { args: [["3"]], expected: 3 },
        { args: [["7", "2", "/"]], expected: 3 },
        { args: [["-7", "2", "/"]], expected: -3 },
        { args: [["5", "1", "2", "+", "4", "*", "+", "3", "-"]], expected: 14 },
      ],
    },
  },
  {
    slug: "largest-rectangle-histogram",
    title: "Largest Rectangle in Histogram",
    kind: "coding",
    topic: "stacks-hashing",
    difficulty: "hard",
    pattern: "Monotonic increasing stack",
    summary: "Find the biggest rectangle that fits under a histogram's bars.",
    statement:
      "Given an array heights where each bar has width 1, return the area of the largest rectangle that can be formed within the histogram.",
    examples: [
      { input: "heights = [2,1,5,6,2,3]", output: "10", note: "The bars of height 5 and 6 give 5 × 2." },
      { input: "heights = [2,4]", output: "4" },
    ],
    hints: [
      "For each bar, imagine the rectangle whose height is exactly that bar. How far can it stretch left and right?",
      "It stretches until it meets a shorter bar on each side.",
      "A stack of bars with increasing heights tells you the left boundary; the bar that pops them is the right boundary.",
    ],
    approach: [
      "Keep a stack of indices with increasing heights. Append a sentinel height 0 at the end to flush the stack.",
      "When heights[i] is lower than the stack top, pop the top: its height is the rectangle height, its right edge is i, and its left edge is the new top + 1.",
      "Width = i - (newTop + 1) (or i if the stack is empty). Track the maximum area. O(n) total.",
    ],
    complexity: { time: "O(n)", space: "O(n)" },
    pitfalls: ["Forgetting the final flush, so the last increasing run is never evaluated.", "Computing width wrongly when the stack becomes empty.", "Checking all pairs of bars, which is O(n²)."],
    followUps: ["Maximal Rectangle in a binary matrix.", "Trapping Rain Water (compare the two).", "Divide and conquer with a segment tree."],
    visualize: [{ slug: "next-greater-element", note: "Same monotonic-stack machinery: each bar finds the nearest smaller bar to its right." }],
    solution: {
      code: `function solve(heights) {
  const bars = [...heights, 0]; // sentinel flushes the stack
  const stack = [];
  let best = 0;
  for (let i = 0; i < bars.length; i++) {
    while (stack.length > 0 && bars[stack[stack.length - 1]] > bars[i]) {
      const height = bars[stack.pop()];
      const left = stack.length === 0 ? 0 : stack[stack.length - 1] + 1;
      best = Math.max(best, height * (i - left));
    }
    stack.push(i);
  }
  return best;
}`,
      tests: [
        { args: [[2, 1, 5, 6, 2, 3]], expected: 10 },
        { args: [[2, 4]], expected: 4 },
        { args: [[1]], expected: 1 },
        { args: [[2, 2, 2]], expected: 6 },
        { args: [[]], expected: 0 },
        { args: [[6, 2, 5, 4, 5, 1, 6]], expected: 12 },
      ],
    },
  },
  {
    slug: "contains-duplicate",
    title: "Contains Duplicate",
    kind: "coding",
    topic: "stacks-hashing",
    difficulty: "easy",
    pattern: "Hash set membership",
    summary: "Detect whether any value appears at least twice.",
    statement: "Given an integer array nums, return true if any value appears at least twice, and false if every element is distinct.",
    examples: [
      { input: "nums = [1,2,3,1]", output: "true" },
      { input: "nums = [1,2,3,4]", output: "false" },
    ],
    hints: [
      "Sorting makes duplicates adjacent, at O(n log n).",
      "Can you answer 'have I seen this before?' in O(1)?",
      "A set gives you that.",
    ],
    approach: [
      "Walk the array with an empty set.",
      "If the current value is already in the set, return true; otherwise add it.",
      "Return false at the end. O(n) time, O(n) space.",
    ],
    complexity: { time: "O(n)", space: "O(n)" },
    pitfalls: ["Comparing every pair (O(n²)).", "Adding to the set before checking membership.", "Mutating the input by sorting it when the caller needs the original order."],
    followUps: ["Contains Duplicate II: duplicates within k positions.", "Contains Duplicate III: values within t of each other.", "O(1) space: when is sorting better?"],
    visualize: [{ slug: "two-sum-hash-map", note: "The map fills as you scan; the same 'seen before?' lookup finds duplicates." }],
    solution: {
      code: `function solve(nums) {
  const seen = new Set();
  for (const x of nums) {
    if (seen.has(x)) return true;
    seen.add(x);
  }
  return false;
}`,
      tests: [
        { args: [[1, 2, 3, 1]], expected: true },
        { args: [[1, 2, 3, 4]], expected: false },
        { args: [[]], expected: false },
        { args: [[1, 1, 1, 3, 3, 4, 3, 2, 4, 2]], expected: true },
        { args: [[7]], expected: false },
      ],
    },
  },
  {
    slug: "valid-anagram",
    title: "Valid Anagram",
    kind: "coding",
    topic: "stacks-hashing",
    difficulty: "easy",
    pattern: "Frequency counting",
    summary: "Check whether two strings contain exactly the same letters with the same counts.",
    statement: "Given two strings s and t, return true if t is an anagram of s: it uses exactly the same characters the same number of times.",
    examples: [
      { input: 's = "anagram", t = "nagaram"', output: "true" },
      { input: 's = "rat", t = "car"', output: "false" },
    ],
    hints: [
      "Different lengths can never be anagrams.",
      "What do two anagrams have in common if you count each letter?",
      "Count up for s and down for t. What should every count be at the end?",
    ],
    approach: [
      "If the lengths differ, return false.",
      "Use a Map of counts: add one for each character of s and subtract one for each character of t.",
      "If any count is negative while subtracting, return false early; otherwise it is true. O(n) time.",
    ],
    complexity: { time: "O(n)", space: "O(k) for k distinct characters" },
    pitfalls: ["Skipping the length check.", "Sorting both strings when a count is enough (O(n log n)).", "Assuming only lowercase letters when the input may be Unicode."],
    followUps: ["Group Anagrams.", "Find all anagrams of p in s (sliding window).", "Unicode input."],
    visualize: [{ slug: "two-sum-hash-map", note: "A hash map of counts, filled as you scan, is the same tool." }],
    solution: {
      code: `function solve(s, t) {
  if (s.length !== t.length) return false;
  const counts = new Map();
  for (const ch of s) counts.set(ch, (counts.get(ch) || 0) + 1);
  for (const ch of t) {
    const left = (counts.get(ch) || 0) - 1;
    if (left < 0) return false;
    counts.set(ch, left);
  }
  return true;
}`,
      tests: [
        { args: ["anagram", "nagaram"], expected: true },
        { args: ["rat", "car"], expected: false },
        { args: ["", ""], expected: true },
        { args: ["a", "ab"], expected: false },
        { args: ["aab", "abb"], expected: false },
        { args: ["listen", "silent"], expected: true },
      ],
    },
  },
  {
    slug: "longest-consecutive-sequence",
    title: "Longest Consecutive Sequence",
    kind: "coding",
    topic: "stacks-hashing",
    difficulty: "medium",
    pattern: "Hash set, start only at sequence beginnings",
    summary: "Find the longest run of consecutive integers in an unsorted array in O(n).",
    statement:
      "Given an unsorted array of integers, return the length of the longest sequence of consecutive values (like 3, 4, 5, 6). The elements do not have to be adjacent in the array. Aim for O(n) time.",
    examples: [
      { input: "nums = [100,4,200,1,3,2]", output: "4", note: "1, 2, 3, 4" },
      { input: "nums = [0,3,7,2,5,8,4,6,0,1]", output: "9" },
    ],
    hints: [
      "Sorting works at O(n log n), but the problem asks for O(n).",
      "Put everything in a set. Which values can only be the start of a run?",
      "A value x starts a run when x - 1 is not in the set.",
    ],
    approach: [
      "Insert all values in a set (duplicates collapse).",
      "For each value x with x - 1 absent, count upward x, x + 1, x + 2, ... while present.",
      "Track the longest run. Each value is visited at most twice in total: O(n).",
    ],
    complexity: { time: "O(n)", space: "O(n)" },
    pitfalls: ["Starting a count from every value, which is O(n²) on long runs.", "Counting duplicates twice.", "Returning 1 for an empty array."],
    followUps: ["Return the sequence itself.", "Do it with Union-Find.", "Longest consecutive path in a tree."],
    visualize: [{ slug: "union-find", note: "An alternative: union x with x + 1 and read the largest set size." }],
    solution: {
      code: `function solve(nums) {
  const set = new Set(nums);
  let best = 0;
  for (const x of set) {
    if (set.has(x - 1)) continue; // not the start of a run
    let length = 1;
    while (set.has(x + length)) length++;
    best = Math.max(best, length);
  }
  return best;
}`,
      tests: [
        { args: [[100, 4, 200, 1, 3, 2]], expected: 4 },
        { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], expected: 9 },
        { args: [[]], expected: 0 },
        { args: [[1, 2, 0, 1]], expected: 3 },
        { args: [[9, 1, 4, 7, 3, -1, 0, 5, 8, -1, 6]], expected: 7 },
        { args: [[5]], expected: 1 },
      ],
    },
  },
  {
    slug: "monotonic-stack-when",
    title: "What is a monotonic stack, and which problems call for one?",
    kind: "concept",
    topic: "stacks-hashing",
    difficulty: "medium",
    pattern: "Monotonic stack / deque",
    summary: "Explain the idea of a monotonic stack and the problem shapes it solves in linear time.",
    answer: {
      short:
        "A monotonic stack keeps its elements in sorted order by popping everything that breaks that order before each push. It answers 'nearest greater (or smaller) element' questions for every position in O(n) total, because each element is pushed and popped at most once.",
      points: [
        "Typical signals: 'next greater element', 'days until warmer', 'previous smaller value', 'largest rectangle'.",
        "Store indices rather than values when you need distances or widths.",
        "Decreasing stack finds the next greater element; increasing stack finds the next smaller element.",
        "Popping resolves the answer for the popped item: the element that caused the pop is its answer.",
        "The cost is amortised O(n): the while-loop inside the for-loop pops each item at most once.",
        "Sliding Window Maximum uses the same idea with a deque, so that items can also leave from the front.",
      ],
    },
    followUps: ["Why is the nested loop still linear?", "Next Greater Element II on a circular array.", "Sum of subarray minimums."],
    visualize: [
      { slug: "next-greater-element", note: "Watch waiting elements sit on the stack until a bigger one pops them." },
      { slug: "sliding-window-maximum", note: "A decreasing deque keeps the window maximum at the front." },
    ],
  },
];
