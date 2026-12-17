/** Interview questions: trees, BSTs and heaps. Trees are given in level-order array form with null gaps (e.g. [3,9,20,null,null,15,7]). */
const BUILD = `  function build(vals) {
    if (vals.length === 0 || vals[0] === null) return null;
    const root = { v: vals[0], l: null, r: null };
    const queue = [root];
    let i = 1;
    for (let head = 0; head < queue.length && i < vals.length; head++) {
      const node = queue[head];
      if (i < vals.length && vals[i] !== null) { node.l = { v: vals[i], l: null, r: null }; queue.push(node.l); }
      i++;
      if (i < vals.length && vals[i] !== null) { node.r = { v: vals[i], l: null, r: null }; queue.push(node.r); }
      i++;
    }
    return root;
  }`;

export const treeHeapQuestions = [
  {
    slug: "binary-tree-inorder",
    title: "Binary Tree Inorder Traversal",
    kind: "coding",
    topic: "trees-heaps",
    difficulty: "easy",
    pattern: "DFS traversal (iterative, explicit stack)",
    summary: "Return the values of a binary tree in left, node, right order without recursion.",
    statement:
      "Given the root of a binary tree (as a level-order array with null for missing children), return its inorder traversal: left subtree, then the node, then the right subtree. Do it iteratively with an explicit stack.",
    examples: [
      { input: "root = [1,null,2,3]", output: "[1,3,2]" },
      { input: "root = [4,2,6,1,3,5,7]", output: "[1,2,3,4,5,6,7]", note: "Inorder on a BST is sorted." },
    ],
    hints: [
      "Recursion is just a call stack. What would you push onto your own stack?",
      "Walk left as far as you can, pushing every node you pass.",
      "Pop, record the value, then move to the popped node's right child and repeat.",
    ],
    approach: [
      "Keep `node` (current) and a stack. While node exists or the stack is non-empty: push node and go left while possible.",
      "When you cannot go left, pop a node, output it, then set node to its right child.",
      "Each node is pushed and popped once: O(n) time, O(h) space for the stack.",
    ],
    complexity: { time: "O(n)", space: "O(h), the height of the tree" },
    pitfalls: ["Recording a node when it is pushed instead of when it is popped.", "Forgetting the empty tree.", "Stack depth equals tree height, so a skewed tree needs O(n)."],
    followUps: ["Preorder and postorder iteratively.", "Morris traversal in O(1) extra space.", "Why is the inorder of a BST sorted?"],
    visualize: [{ slug: "tree-traversals", note: "Switch the order to inorder and watch the call stack mirror the explicit stack." }],
    solution: {
      code: `function solve(vals) {
${BUILD}
  const out = [];
  const stack = [];
  let node = build(vals);
  while (node || stack.length > 0) {
    while (node) { stack.push(node); node = node.l; }
    node = stack.pop();
    out.push(node.v);
    node = node.r;
  }
  return out;
}`,
      tests: [
        { args: [[1, null, 2, 3]], expected: [1, 3, 2] },
        { args: [[]], expected: [] },
        { args: [[1]], expected: [1] },
        { args: [[4, 2, 6, 1, 3, 5, 7]], expected: [1, 2, 3, 4, 5, 6, 7] },
        { args: [[1, 2, null, 3]], expected: [3, 2, 1] },
      ],
    },
  },
  {
    slug: "maximum-depth-binary-tree",
    title: "Maximum Depth of a Binary Tree",
    kind: "coding",
    topic: "trees-heaps",
    difficulty: "easy",
    pattern: "Recursion on subtrees / level-order BFS",
    summary: "Count the number of levels in a binary tree.",
    statement:
      "Given the root of a binary tree (level-order array, null for gaps), return its maximum depth: the number of nodes on the longest path from the root down to a leaf. An empty tree has depth 0.",
    examples: [
      { input: "root = [3,9,20,null,null,15,7]", output: "3" },
      { input: "root = [1,null,2]", output: "2" },
    ],
    hints: [
      "The depth of a tree is defined in terms of the depth of its subtrees.",
      "What is the depth of an empty tree?",
      "Alternatively, count the levels a BFS goes through.",
    ],
    approach: [
      "Recursive: depth(node) = 0 for null, else 1 + max(depth(left), depth(right)).",
      "Or BFS level by level and count levels, which avoids deep recursion on skewed trees.",
      "Both visit each node once: O(n).",
    ],
    complexity: { time: "O(n)", space: "O(h) recursion, or O(w) for BFS" },
    pitfalls: ["Returning the edge count instead of the node count.", "Missing the empty-tree base case.", "Recursion depth on a very skewed tree."],
    followUps: ["Minimum depth (careful with nodes that have one child).", "Check whether a tree is height-balanced.", "Diameter of a binary tree."],
    visualize: [
      { slug: "level-order-traversal", note: "Each level the queue empties is one unit of depth." },
      { slug: "tree-traversals", note: "The call stack grows to the depth of the tree." },
    ],
    solution: {
      code: `function solve(vals) {
${BUILD}
  const root = build(vals);
  if (!root) return 0;
  let depth = 0;
  let level = [root];
  while (level.length > 0) {
    depth++;
    const next = [];
    for (const node of level) {
      if (node.l) next.push(node.l);
      if (node.r) next.push(node.r);
    }
    level = next;
  }
  return depth;
}`,
      tests: [
        { args: [[3, 9, 20, null, null, 15, 7]], expected: 3 },
        { args: [[]], expected: 0 },
        { args: [[1]], expected: 1 },
        { args: [[1, null, 2]], expected: 2 },
        { args: [[1, 2, 3, 4, null, null, 5]], expected: 3 },
      ],
    },
  },
  {
    slug: "validate-binary-search-tree",
    title: "Validate Binary Search Tree",
    kind: "coding",
    topic: "trees-heaps",
    difficulty: "medium",
    pattern: "DFS with value bounds (or inorder is sorted)",
    summary: "Decide whether a binary tree satisfies the BST ordering everywhere, not just locally.",
    statement:
      "Given the root of a binary tree (level-order array, null for gaps), return true if it is a valid binary search tree: for every node, all values in the left subtree are strictly smaller and all values in the right subtree are strictly larger.",
    examples: [
      { input: "root = [2,1,3]", output: "true" },
      { input: "root = [5,1,4,null,null,3,6]", output: "false", note: "The right child 4 is smaller than the root 5." },
    ],
    hints: [
      "Checking only that left < node < right for each node is not enough. Find a counter-example.",
      "Each node must lie inside an open interval inherited from all of its ancestors.",
      "Alternatively: a BST's inorder traversal is strictly increasing.",
    ],
    approach: [
      "Carry (low, high) bounds down the recursion. The root has (-Infinity, Infinity).",
      "Going left tightens high to the node's value; going right tightens low.",
      "A node outside (low, high) makes the tree invalid. O(n) time.",
    ],
    complexity: { time: "O(n)", space: "O(h)" },
    pitfalls: ["Comparing only with the direct parent.", "Allowing duplicates when the problem says strictly.", "Using Number.MIN_VALUE (a tiny positive number) as the lower bound."],
    followUps: ["Recover a BST where two nodes were swapped.", "Do it with an iterative inorder traversal.", "What changes if duplicates are allowed on the left?"],
    visualize: [
      { slug: "bst-insert", note: "Every insert keeps the ordering invariant this question checks." },
      { slug: "tree-traversals", note: "Inorder on a valid BST visits values in increasing order." },
    ],
    solution: {
      code: `function solve(vals) {
${BUILD}
  function ok(node, low, high) {
    if (!node) return true;
    if (node.v <= low || node.v >= high) return false;
    return ok(node.l, low, node.v) && ok(node.r, node.v, high);
  }
  return ok(build(vals), -Infinity, Infinity);
}`,
      tests: [
        { args: [[2, 1, 3]], expected: true },
        { args: [[5, 1, 4, null, null, 3, 6]], expected: false },
        { args: [[]], expected: true },
        { args: [[5, 4, 6, null, null, 3, 7]], expected: false },
        { args: [[2, 2, 2]], expected: false },
        { args: [[1]], expected: true },
        { args: [[8, 4, 12, 2, 6, 10, 14]], expected: true },
      ],
    },
  },
  {
    slug: "lowest-common-ancestor-bst",
    title: "Lowest Common Ancestor of a BST",
    kind: "coding",
    topic: "trees-heaps",
    difficulty: "medium",
    pattern: "BST navigation by comparison",
    summary: "Find the deepest node that has both given values below it, using the BST ordering.",
    statement:
      "Given a BST (level-order array, null for gaps) and two values p and q that both exist in it, return the value of their lowest common ancestor: the deepest node that has both p and q in its subtree (a node counts as its own descendant).",
    examples: [
      { input: "root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 8", output: "6" },
      { input: "root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 4", output: "2", note: "A node can be its own ancestor." },
    ],
    hints: [
      "Start at the root. Where are p and q relative to it?",
      "If both are smaller, the answer is in the left subtree. If both are larger, in the right.",
      "The first node where p and q are on different sides (or equal it) is the answer.",
    ],
    approach: [
      "Walk down from the root: if p and q are both < node go left; both > node go right.",
      "Otherwise the paths split here (or one of them is this node): return it.",
      "O(h) time, O(1) space iteratively.",
    ],
    complexity: { time: "O(h)", space: "O(1)" },
    pitfalls: ["Using the general binary-tree LCA (O(n)) and ignoring the BST ordering.", "Forgetting that p or q can itself be the ancestor.", "Assuming p < q."],
    followUps: ["LCA of a general binary tree.", "LCA when p or q may be missing.", "Distance between two nodes in a BST."],
    visualize: [{ slug: "bst-search", note: "The LCA is the last node shared by the search paths to p and q." }],
    solution: {
      code: `function solve(vals, p, q) {
${BUILD}
  let node = build(vals);
  while (node) {
    if (p < node.v && q < node.v) node = node.l;
    else if (p > node.v && q > node.v) node = node.r;
    else return node.v;
  }
  return null;
}`,
      tests: [
        { args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 8], expected: 6 },
        { args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 4], expected: 2 },
        { args: [[2, 1], 2, 1], expected: 2 },
        { args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 3, 5], expected: 4 },
        { args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 0, 5], expected: 2 },
        { args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 7, 9], expected: 8 },
      ],
    },
  },
  {
    slug: "kth-smallest-in-bst",
    title: "Kth Smallest Element in a BST",
    kind: "coding",
    topic: "trees-heaps",
    difficulty: "medium",
    pattern: "Inorder traversal with early exit",
    summary: "Use the sorted inorder order of a BST to find the kth smallest value.",
    statement:
      "Given a BST (level-order array, null for gaps) and an integer k (1-indexed), return the kth smallest value in the tree.",
    examples: [
      { input: "root = [3,1,4,null,2], k = 1", output: "1" },
      { input: "root = [5,3,6,2,4,null,null,1], k = 3", output: "3" },
    ],
    hints: [
      "What order does an inorder traversal visit a BST in?",
      "You do not need to visit the whole tree. When can you stop?",
      "Count nodes as you pop them from your stack.",
    ],
    approach: [
      "Iterative inorder with a stack; decrement k each time you pop a node.",
      "When k reaches 0, that node's value is the answer. Stop immediately.",
      "O(h + k) time: h to reach the leftmost node, then k pops.",
    ],
    complexity: { time: "O(h + k)", space: "O(h)" },
    pitfalls: ["Collecting the whole inorder list when you can stop early.", "Off-by-one: k is 1-indexed.", "Recursing without a way to stop early."],
    followUps: ["The tree is modified often and k varies: store subtree sizes in each node.", "Kth largest (reverse inorder).", "Range sum of a BST."],
    visualize: [
      { slug: "tree-traversals", note: "Pick inorder: the kth visited node is the answer." },
      { slug: "bst-search", note: "Search relies on the same ordering." },
    ],
    solution: {
      code: `function solve(vals, k) {
${BUILD}
  const stack = [];
  let node = build(vals);
  while (node || stack.length > 0) {
    while (node) { stack.push(node); node = node.l; }
    node = stack.pop();
    if (--k === 0) return node.v;
    node = node.r;
  }
  return null;
}`,
      tests: [
        { args: [[3, 1, 4, null, 2], 1], expected: 1 },
        { args: [[5, 3, 6, 2, 4, null, null, 1], 3], expected: 3 },
        { args: [[5, 3, 6, 2, 4, null, null, 1], 6], expected: 6 },
        { args: [[1], 1], expected: 1 },
        { args: [[2, 1, 3], 2], expected: 2 },
      ],
    },
  },
  {
    slug: "top-k-frequent-elements",
    title: "Top K Frequent Elements",
    kind: "coding",
    topic: "trees-heaps",
    difficulty: "medium",
    pattern: "Frequency count + heap or bucket sort",
    summary: "Return the k most common values, in better than O(n log n) when possible.",
    statement:
      "Given an integer array nums and an integer k, return the k most frequent elements, ordered by frequency (highest first). Break ties by the smaller value first. You may assume k is valid.",
    examples: [
      { input: "nums = [1,1,1,2,2,3], k = 2", output: "[1,2]" },
      { input: "nums = [3,0,1,0], k = 1", output: "[0]" },
    ],
    hints: [
      "First count how often each value occurs.",
      "A min-heap of size k keeps the k best seen so far. What goes at its root?",
      "Frequencies are at most n, so you can also bucket values by frequency.",
    ],
    approach: [
      "Count frequencies in a map.",
      "Heap version: keep a min-heap of size k by frequency; O(n log k).",
      "Bucket version: bucket[f] holds values with frequency f; read buckets from high to low until k values: O(n).",
    ],
    complexity: { time: "O(n) with buckets, O(n log k) with a heap", space: "O(n)" },
    pitfalls: ["Sorting all distinct values when k is small (O(n log n) is acceptable but not the point).", "Using a max-heap of everything and popping k.", "Not defining a tie-break, so the output order is unstable."],
    followUps: ["Top K frequent words (lexicographic tie-break).", "Streaming data: keep the answer up to date.", "K closest points to the origin."],
    visualize: [{ slug: "heap-extract-max", note: "Extract-max repeatedly pulls the most frequent item to the top." }],
    solution: {
      code: `function solve(nums, k) {
  const count = new Map();
  for (const x of nums) count.set(x, (count.get(x) || 0) + 1);
  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [value, freq] of count) buckets[freq].push(value);
  const out = [];
  for (let f = buckets.length - 1; f >= 1 && out.length < k; f--) {
    buckets[f].sort((a, b) => a - b);
    for (const value of buckets[f]) {
      if (out.length < k) out.push(value);
    }
  }
  return out;
}`,
      tests: [
        { args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2] },
        { args: [[1], 1], expected: [1] },
        { args: [[4, 4, 5, 5, 6], 2], expected: [4, 5] },
        { args: [[3, 0, 1, 0], 1], expected: [0] },
        { args: [[1, 2], 2], expected: [1, 2] },
        { args: [[5, 5, 5, 2, 2, 9, 9, 9, 9], 2], expected: [9, 5] },
      ],
    },
  },
  {
    slug: "merge-k-sorted-lists",
    title: "Merge k Sorted Lists",
    kind: "coding",
    topic: "trees-heaps",
    difficulty: "hard",
    pattern: "Min-heap of list heads",
    summary: "Merge k sorted lists into one sorted list using a heap of the current heads.",
    statement:
      "You are given k sorted arrays of integers (some may be empty). Merge them into one sorted array. Aim for O(N log k), where N is the total number of values.",
    examples: [
      { input: "lists = [[1,4,5],[1,3,4],[2,6]]", output: "[1,1,2,3,4,4,5,6]" },
      { input: "lists = [[],[]]", output: "[]" },
    ],
    hints: [
      "Merging two sorted lists is a two-pointer job. With k lists you would compare k heads each time.",
      "A min-heap can give you the smallest of the k heads in O(log k).",
      "When you pop a value, push the next value from the same list.",
    ],
    approach: [
      "Push (value, listIndex, position) for the first element of every non-empty list into a min-heap.",
      "Repeatedly pop the minimum, append it to the output, and push the next element of that list if it has one.",
      "Heap size stays at most k, so each of the N pops costs O(log k).",
    ],
    complexity: { time: "O(N log k)", space: "O(k) for the heap plus the output" },
    pitfalls: ["Putting all N values in the heap (O(N log N), no better than sorting).", "Not handling empty lists.", "Comparing arrays instead of the head values."],
    followUps: ["Merge two sorted lists (the building block).", "Divide and conquer merging: why is it also O(N log k)?", "Smallest range covering elements from k lists."],
    visualize: [{ slug: "heap-extract-max", note: "The heap here is the mirror image (a min-heap): same sift-down, comparisons flipped." }],
    solution: {
      code: `function solve(lists) {
  const heap = []; // entries are [value, list, index]
  const less = (a, b) => a[0] < b[0];
  function push(item) {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!less(heap[i], heap[p])) break;
      [heap[i], heap[p]] = [heap[p], heap[i]];
      i = p;
    }
  }
  function pop() {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        let s = i;
        const l = 2 * i + 1, r = l + 1;
        if (l < heap.length && less(heap[l], heap[s])) s = l;
        if (r < heap.length && less(heap[r], heap[s])) s = r;
        if (s === i) break;
        [heap[i], heap[s]] = [heap[s], heap[i]];
        i = s;
      }
    }
    return top;
  }
  lists.forEach((list, li) => { if (list.length > 0) push([list[0], li, 0]); });
  const out = [];
  while (heap.length > 0) {
    const [value, li, idx] = pop();
    out.push(value);
    if (idx + 1 < lists[li].length) push([lists[li][idx + 1], li, idx + 1]);
  }
  return out;
}`,
      tests: [
        { args: [[[1, 4, 5], [1, 3, 4], [2, 6]]], expected: [1, 1, 2, 3, 4, 4, 5, 6] },
        { args: [[[], []]], expected: [] },
        { args: [[]], expected: [] },
        { args: [[[5]]], expected: [5] },
        { args: [[[1, 2, 3], [], [0, 10]]], expected: [0, 1, 2, 3, 10] },
        { args: [[[-3, -1], [-2], [0]]], expected: [-3, -2, -1, 0] },
      ],
    },
  },
  {
    slug: "running-median",
    title: "Find Median from a Data Stream",
    kind: "coding",
    topic: "trees-heaps",
    difficulty: "hard",
    pattern: "Two heaps (max-heap low half, min-heap high half)",
    summary: "Report the median after every new number using two balanced heaps.",
    statement:
      "Numbers arrive one at a time. After each new number, report the median of everything seen so far (the middle value, or the average of the two middle values when the count is even). Given the array of arrivals, return the array of medians.",
    examples: [
      { input: "nums = [1,2,3]", output: "[1,1.5,2]" },
      { input: "nums = [2,1,5,7,2,0,5]", output: "[2,1.5,2,3.5,2,2,2]" },
    ],
    hints: [
      "Sorting after every arrival is O(n log n) per query. Can you keep the data partly organized?",
      "Split the numbers into a lower half and an upper half. Which element of each half do you need?",
      "A max-heap for the lower half and a min-heap for the upper half expose both middle elements.",
    ],
    approach: [
      "Maintain `low` (max-heap) and `high` (min-heap) with sizes equal, or low larger by one.",
      "Insert into low, move low's maximum to high, then rebalance so low is never smaller than high.",
      "The median is low's top (odd count) or the mean of both tops (even). Each insert costs O(log n).",
    ],
    complexity: { time: "O(log n) per number", space: "O(n)" },
    pitfalls: ["Letting the heaps drift out of balance by two or more.", "Integer division when the median should be x.5.", "Forgetting every number in low must be at most every number in high."],
    followUps: ["Sliding window median.", "What if all numbers are within 0..100? (counting array)", "What if 99% of numbers are within 0..100?"],
    visualize: [{ slug: "heap-insert", note: "Each insert sifts up; the two heaps are a max-heap and its flipped twin." }],
    solution: {
      code: `function solve(nums) {
  function makeHeap(better) {
    const a = [];
    return {
      size: () => a.length,
      top: () => a[0],
      push(x) {
        a.push(x);
        let i = a.length - 1;
        while (i > 0) {
          const p = (i - 1) >> 1;
          if (!better(a[i], a[p])) break;
          [a[i], a[p]] = [a[p], a[i]];
          i = p;
        }
      },
      pop() {
        const top = a[0];
        const last = a.pop();
        if (a.length > 0) {
          a[0] = last;
          let i = 0;
          for (;;) {
            let s = i;
            const l = 2 * i + 1, r = l + 1;
            if (l < a.length && better(a[l], a[s])) s = l;
            if (r < a.length && better(a[r], a[s])) s = r;
            if (s === i) break;
            [a[i], a[s]] = [a[s], a[i]];
            i = s;
          }
        }
        return top;
      },
    };
  }
  const low = makeHeap((x, y) => x > y);  // max-heap
  const high = makeHeap((x, y) => x < y); // min-heap
  const medians = [];
  for (const x of nums) {
    low.push(x);
    high.push(low.pop());
    if (high.size() > low.size()) low.push(high.pop());
    medians.push(low.size() > high.size() ? low.top() : (low.top() + high.top()) / 2);
  }
  return medians;
}`,
      tests: [
        { args: [[1, 2, 3]], expected: [1, 1.5, 2] },
        { args: [[5]], expected: [5] },
        { args: [[2, 1, 5, 7, 2, 0, 5]], expected: [2, 1.5, 2, 3.5, 2, 2, 2] },
        { args: [[]], expected: [] },
        { args: [[3, 3, 3, 3]], expected: [3, 3, 3, 3] },
        { args: [[-1, -2, -3]], expected: [-1, -1.5, -2] },
      ],
    },
  },
  {
    slug: "heap-basics",
    title: "How does a binary heap work, and when would you use one?",
    kind: "concept",
    topic: "trees-heaps",
    difficulty: "medium",
    pattern: "Priority queue / binary heap",
    summary: "Explain the heap property, why it fits in an array, and what insert, extract and heapify cost.",
    answer: {
      short:
        "A binary heap is a complete binary tree stored in an array where every parent is at least as large as its children (max-heap) or at most as large (min-heap). It gives O(1) access to the extreme element and O(log n) insert and extract, which is why it backs priority queues.",
      points: [
        "The array layout needs no pointers: the children of index i are 2i+1 and 2i+2, and the parent is (i-1)/2.",
        "Insert appends at the end and sifts up while it beats its parent: O(log n).",
        "Extract-max swaps the root with the last element, shrinks the heap, and sifts the new root down: O(log n).",
        "Building a heap from n items with bottom-up heapify is O(n), not O(n log n).",
        "Heap sort extracts repeatedly in place: O(n log n) time, O(1) extra space, but not stable.",
        "A heap is not a sorted structure: only the root is known, so arbitrary search is O(n).",
      ],
    },
    followUps: ["Why is bottom-up heapify O(n)?", "Implement a priority queue with decrease-key (as Dijkstra needs).", "Heap versus balanced BST: when is each better?"],
    visualize: [
      { slug: "heap-insert", note: "Watch an inserted value sift up past smaller parents." },
      { slug: "heap-extract-max", note: "See the root replaced by the last leaf and sifted down." },
      { slug: "heap-sort", note: "Repeated extraction sorts the array in place." },
    ],
  },
  {
    slug: "unbalanced-bst",
    title: "Why does a BST's shape matter, and how do you fix a bad one?",
    kind: "concept",
    topic: "trees-heaps",
    difficulty: "medium",
    pattern: "BST height and balancing",
    summary: "Explain why inserting sorted data into a plain BST is slow and what self-balancing trees do about it.",
    answer: {
      short:
        "Search, insert and delete in a BST cost O(height). A random BST has height about log n, but inserting already-sorted values builds a chain of height n, so every operation degrades to O(n). Self-balancing trees (AVL, red-black) rotate nodes to keep the height at O(log n).",
      points: [
        "The shape depends on insertion order, not just on the set of values.",
        "Inserting 1, 2, 3, 4, 5 in order creates a right-leaning linked list.",
        "AVL trees keep subtree heights within 1 of each other; red-black trees allow a looser, cheaper bound.",
        "Rotations change the shape but preserve the inorder (sorted) order.",
        "Alternatives: shuffle the input first, build from a sorted array by picking middles, or use a B-tree for disk-based data.",
        "A hash table is faster for pure lookups but cannot give sorted order or range queries.",
      ],
    },
    followUps: ["Convert a sorted array to a height-balanced BST.", "How many rotations can one AVL insert need?", "Why do databases use B-trees instead of binary trees?"],
    visualize: [
      { slug: "bst-insert", note: "Insert 1 to 7 in sorted order and watch the tree become a chain." },
      { slug: "bst-delete", note: "Deleting also depends on shape: the in-order successor may be deep." },
    ],
  },
];
