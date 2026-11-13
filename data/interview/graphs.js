/** Interview questions: graph traversal with BFS (grids, trees, implicit graphs). */
export const graphQuestions = [
  {
    slug: "number-of-islands",
    title: "Number of Islands",
    kind: "coding",
    topic: "graphs",
    difficulty: "medium",
    pattern: "BFS flood fill on a grid",
    summary: "Count connected groups of land cells in a grid.",
    statement:
      'Given an m × n grid of "1" (land) and "0" (water), return the number of islands. An island is formed by connecting adjacent land cells horizontally or vertically. You may assume all four edges of the grid are surrounded by water.',
    examples: [
      { input: 'grid = [["1","1","0"],["1","1","0"],["0","0","1"]]', output: "2" },
      { input: 'grid = [["1","0","1"]]', output: "2" },
    ],
    hints: [
      "Think of each land cell as a node and each pair of adjacent land cells as an edge. You are counting connected components.",
      "Scan every cell. The first time you meet an unvisited land cell, you have found a new island.",
      "Run a BFS from it that marks every connected land cell as visited so it is not counted again.",
    ],
    approach: [
      "Keep a visited grid (or overwrite land with water in a copy).",
      "For each unvisited '1': increment the island count and BFS over its four neighbours, marking cells visited when they are enqueued (not when dequeued) so nothing is queued twice.",
      "Every cell is enqueued at most once: O(m·n).",
    ],
    complexity: { time: "O(m·n)", space: "O(m·n) worst case for the queue and visited grid" },
    pitfalls: ["Marking visited on dequeue lets the same cell be enqueued many times.", "Mutating the input grid when the caller needs it afterwards.", "Forgetting the empty-grid case."],
    followUps: ["Max Area of Island.", "Number of Islands II (cells added over time; Union-Find).", "Use DFS instead and compare stack depth."],
    visualize: [{ slug: "breadth-first-search", note: "The grid is an implicit graph: BFS discovers neighbours level by level exactly like this." }],
    solution: {
      code: `function solve(grid) {
  if (grid.length === 0) return 0;
  const rows = grid.length, cols = grid[0].length;
  const seen = grid.map((row) => row.map(() => false));
  let islands = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== "1" || seen[r][c]) continue;
      islands++;
      seen[r][c] = true;
      const queue = [[r, c]];
      for (let head = 0; head < queue.length; head++) {
        const [y, x] = queue[head];
        for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ny = y + dy, nx = x + dx;
          if (ny >= 0 && ny < rows && nx >= 0 && nx < cols && grid[ny][nx] === "1" && !seen[ny][nx]) {
            seen[ny][nx] = true;               // mark when enqueued
            queue.push([ny, nx]);
          }
        }
      }
    }
  }
  return islands;
}`,
      tests: [
        { args: [[["1", "1", "1", "1", "0"], ["1", "1", "0", "1", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "0", "0", "0"]]], expected: 1 },
        { args: [[["1", "1", "0", "0", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "1", "0", "0"], ["0", "0", "0", "1", "1"]]], expected: 3 },
        { args: [[["0"]]], expected: 0 },
        { args: [[]], expected: 0 },
        { args: [[["1", "0", "1"]]], expected: 2 },
        { args: [[["1", "0"], ["0", "1"]]], expected: 2 },
      ],
    },
  },
  {
    slug: "binary-tree-level-order",
    title: "Binary Tree Level Order Traversal",
    kind: "coding",
    topic: "graphs",
    difficulty: "medium",
    pattern: "BFS by levels",
    summary: "Return a tree's values level by level.",
    statement:
      "Given the root of a binary tree (nodes shaped { val, left, right }), return the level order traversal of its nodes' values: left to right, level by level.",
    examples: [
      { input: "root = [3,9,20,null,null,15,7]", output: "[[3],[9,20],[15,7]]" },
      { input: "root = [1]", output: "[[1]]" },
    ],
    hints: [
      "A queue visits nodes in the order they were discovered, which is exactly level order.",
      "To separate the levels, note the queue's size at the start of each round.",
      "Process exactly that many nodes, pushing their children for the next round.",
    ],
    approach: [
      "If the root is null return [].",
      "Put the root in the queue. While the queue is not empty: let n be its length; take n nodes, collect their values as one level, and enqueue their children.",
      "Each node is handled once: O(n) time, and the queue holds at most one level: O(width) space.",
    ],
    complexity: { time: "O(n)", space: "O(w), w = maximum width of the tree" },
    pitfalls: ["Reading queue.length inside the inner loop (it changes as children are pushed).", "Forgetting the empty tree."],
    followUps: ["Zigzag level order.", "Right Side View of a tree.", "Average of Levels."],
    visualize: [{ slug: "breadth-first-search", note: "The “Layered tree” example shows the queue emptying one level at a time (the d= labels)." }],
    solution: {
      code: `function solve(root) {
  if (!root) return [];
  const levels = [];
  let queue = [root];
  while (queue.length > 0) {
    const next = [], level = [];
    for (const node of queue) {               // exactly the nodes of this level
      level.push(node.val);
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    levels.push(level);
    queue = next;
  }
  return levels;
}`,
      tests: [
        { args: [{ val: 3, left: { val: 9 }, right: { val: 20, left: { val: 15 }, right: { val: 7 } } }], expected: [[3], [9, 20], [15, 7]] },
        { args: [{ val: 1 }], expected: [[1]] },
        { args: [null], expected: [] },
        { args: [{ val: 1, right: { val: 2, right: { val: 3 } } }], expected: [[1], [2], [3]] },
        { args: [{ val: 1, left: { val: 2, left: { val: 4 } }, right: { val: 3, right: { val: 5 } } }], expected: [[1], [2, 3], [4, 5]] },
      ],
    },
  },
  {
    slug: "rotting-oranges",
    title: "Rotting Oranges",
    kind: "coding",
    topic: "graphs",
    difficulty: "medium",
    pattern: "Multi-source BFS",
    summary: "Minutes until every fresh orange rots, or −1 if some never do.",
    statement:
      "In a grid, 0 is an empty cell, 1 is a fresh orange and 2 is a rotten orange. Every minute, any fresh orange that is 4-directionally adjacent to a rotten orange becomes rotten. Return the minimum number of minutes until no fresh orange remains, or −1 if that is impossible.",
    examples: [
      { input: "grid = [[2,1,1],[1,1,0],[0,1,1]]", output: "4" },
      { input: "grid = [[2,1,1],[0,1,1],[1,0,1]]", output: "-1", note: "the bottom-left orange is unreachable" },
    ],
    hints: [
      "The rot spreads one step per minute: that is a BFS where every level is one minute.",
      "There can be several rotten oranges at the start. Put all of them in the queue before you begin.",
      "Count the fresh oranges; if any remain after the BFS, the answer is −1.",
    ],
    approach: [
      "Enqueue every initially rotten orange and count the fresh ones.",
      "Process the queue level by level. Each level, turn adjacent fresh oranges rotten, decrement the fresh count and enqueue them. After each level that spreads rot, add one minute.",
      "Return the minutes if fresh == 0, else −1.",
    ],
    complexity: { time: "O(m·n)", space: "O(m·n)" },
    pitfalls: ["Counting a minute for a level that spreads nothing.", "Running one BFS per rotten orange instead of one combined BFS."],
    followUps: ["01 Matrix (distance to nearest 0).", "Walls and Gates."],
    visualize: [{ slug: "breadth-first-search", note: "BFS levels equal minutes; start with several sources by pre-loading the queue." }],
    solution: {
      code: `function solve(grid) {
  const rows = grid.length, cols = rows ? grid[0].length : 0;
  const g = grid.map((row) => row.slice());
  const queue = [];
  let fresh = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === 2) queue.push([r, c]);
      else if (g[r][c] === 1) fresh++;
    }
  }
  let minutes = 0;
  for (let head = 0; head < queue.length && fresh > 0; ) {
    const levelEnd = queue.length;               // one BFS level = one minute
    for (; head < levelEnd; head++) {
      const [r, c] = queue[head];
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && g[nr][nc] === 1) {
          g[nr][nc] = 2;
          fresh--;
          queue.push([nr, nc]);
        }
      }
    }
    minutes++;
  }
  return fresh === 0 ? minutes : -1;
}`,
      tests: [
        { args: [[[2, 1, 1], [1, 1, 0], [0, 1, 1]]], expected: 4 },
        { args: [[[2, 1, 1], [0, 1, 1], [1, 0, 1]]], expected: -1 },
        { args: [[[0, 2]]], expected: 0 },
        { args: [[[0]]], expected: 0 },
        { args: [[[1]]], expected: -1 },
        { args: [[[2], [1], [1], [1], [2], [1], [1]]], expected: 2 },
      ],
    },
  },
  {
    slug: "shortest-path-binary-matrix",
    title: "Shortest Path in Binary Matrix",
    kind: "coding",
    topic: "graphs",
    difficulty: "medium",
    pattern: "BFS shortest path (unweighted)",
    summary: "Shortest clear path from the top-left to the bottom-right of a grid, moving in 8 directions.",
    statement:
      "Given an n × n binary matrix, return the length of the shortest clear path from the top-left cell to the bottom-right cell, or −1 if there is none. A clear path only visits cells with value 0 and moves between cells that share an edge or a corner (8 directions). The length counts the cells on the path.",
    examples: [
      { input: "grid = [[0,1],[1,0]]", output: "2" },
      { input: "grid = [[0,0,0],[1,1,0],[1,1,0]]", output: "4" },
    ],
    hints: [
      "Every move has the same cost, so which algorithm finds shortest paths in an unweighted graph?",
      "BFS. The first time you reach the target is the shortest path.",
      "Store the distance with each queue entry, and mark cells visited as you enqueue them.",
    ],
    approach: [
      "If the start or the end is blocked return −1.",
      "BFS from (0, 0) with distance 1, trying all 8 neighbours that are in bounds, clear and unvisited.",
      "Return the distance when you dequeue the bottom-right cell; if the queue empties, return −1.",
    ],
    complexity: { time: "O(n²)", space: "O(n²)" },
    pitfalls: ["Using DFS: it finds a path, not the shortest.", "Forgetting the 1×1 grid (answer 1 if it is 0).", "Not checking that the start cell is clear."],
    followUps: ["Return the path itself (store parents).", "Weighted cells: Dijkstra instead of BFS."],
    visualize: [{ slug: "breadth-first-search", note: "The d= label on each node is the shortest distance from the start, exactly what this solution tracks." }],
    solution: {
      code: `function solve(grid) {
  const n = grid.length;
  if (n === 0 || grid[0][0] === 1 || grid[n - 1][n - 1] === 1) return -1;
  const seen = grid.map((row) => row.map(() => false));
  seen[0][0] = true;
  const queue = [[0, 0, 1]];                       // row, col, path length
  for (let head = 0; head < queue.length; head++) {
    const [r, c, dist] = queue[head];
    if (r === n - 1 && c === n - 1) return dist;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] === 0 && !seen[nr][nc]) {
          seen[nr][nc] = true;
          queue.push([nr, nc, dist + 1]);
        }
      }
    }
  }
  return -1;
}`,
      tests: [
        { args: [[[0, 1], [1, 0]]], expected: 2 },
        { args: [[[0, 0, 0], [1, 1, 0], [1, 1, 0]]], expected: 4 },
        { args: [[[1, 0, 0], [1, 1, 0], [1, 1, 0]]], expected: -1 },
        { args: [[[0]]], expected: 1 },
        { args: [[[0, 0], [0, 0]]], expected: 2 },
        { args: [[[0, 1], [1, 1]]], expected: -1 },
      ],
    },
  },
  {
    slug: "word-ladder",
    title: "Word Ladder",
    kind: "coding",
    topic: "graphs",
    difficulty: "hard",
    pattern: "BFS on an implicit graph",
    summary: "Shortest transformation sequence between two words, changing one letter at a time.",
    statement:
      "Given beginWord, endWord and a dictionary wordList, return the number of words in the shortest transformation sequence from beginWord to endWord, where each step changes exactly one letter and every intermediate word must be in wordList. Return 0 if no sequence exists.",
    examples: [
      { input: 'beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log","cog"]', output: "5", note: "hit → hot → dot → dog → cog" },
      { input: 'beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log"]', output: "0" },
    ],
    hints: [
      "Treat each word as a node and connect words that differ by one letter. You want the shortest path.",
      "You do not need to build the graph first: generate neighbours on the fly by changing each letter.",
      "Use a set for O(1) dictionary lookups and a visited set so a word is processed once.",
    ],
    approach: [
      "Put all dictionary words in a Set. If endWord is missing, return 0.",
      "BFS level by level from beginWord. For each word, try replacing every position with every letter a–z; each candidate in the set and not yet visited joins the next level.",
      "The level number when endWord is reached is the answer. Bidirectional BFS roughly squares the speed.",
    ],
    complexity: { time: "O(N · L · 26) where N = words, L = word length", space: "O(N · L)" },
    pitfalls: ["Forgetting to check that endWord is in the list.", "Not marking visited words, which causes cycles and blow-up.", "Counting edges instead of words (the answer includes beginWord)."],
    followUps: ["Word Ladder II: return all shortest sequences.", "Bidirectional BFS."],
    visualize: [{ slug: "breadth-first-search", note: "The graph is implicit here, but the level-by-level exploration is identical." }],
    solution: {
      code: `function solve(beginWord, endWord, wordList) {
  const words = new Set(wordList);
  if (!words.has(endWord)) return 0;
  const seen = new Set([beginWord]);
  let queue = [beginWord], steps = 1;
  while (queue.length > 0) {
    const next = [];
    for (const word of queue) {
      if (word === endWord) return steps;
      for (let i = 0; i < word.length; i++) {
        for (let c = 97; c < 123; c++) {
          const candidate = word.slice(0, i) + String.fromCharCode(c) + word.slice(i + 1);
          if (words.has(candidate) && !seen.has(candidate)) {
            seen.add(candidate);
            next.push(candidate);
          }
        }
      }
    }
    queue = next;
    steps++;
  }
  return 0;
}`,
      tests: [
        { args: ["hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]], expected: 5 },
        { args: ["hit", "cog", ["hot", "dot", "dog", "lot", "log"]], expected: 0 },
        { args: ["a", "c", ["a", "b", "c"]], expected: 2 },
        { args: ["hot", "dog", ["hot", "dog"]], expected: 0 },
        { args: ["lost", "cost", ["most", "fist", "lost", "cost", "fish"]], expected: 2 },
      ],
    },
  },
  {
    slug: "course-schedule",
    title: "Course Schedule",
    kind: "coding",
    topic: "graphs",
    difficulty: "medium",
    pattern: "BFS topological sort (Kahn's algorithm)",
    summary: "Can all courses be finished given prerequisite pairs? (Cycle detection in a directed graph.)",
    statement:
      "There are numCourses courses labelled 0..numCourses − 1. prerequisites[i] = [a, b] means you must take course b before course a. Return true if you can finish all courses, otherwise false.",
    examples: [
      { input: "numCourses = 2, prerequisites = [[1,0]]", output: "true" },
      { input: "numCourses = 2, prerequisites = [[1,0],[0,1]]", output: "false", note: "a cycle" },
    ],
    hints: [
      "Model courses as nodes and 'b before a' as an edge b → a. Finishing every course means the graph has a valid ordering, so it must have no cycle.",
      "A course with no unmet prerequisites can be taken now. Which structure repeatedly gives you those?",
      "Track each node's in-degree. Start a queue with every in-degree-0 node; taking a course reduces its dependants' in-degrees.",
    ],
    approach: [
      "Build adjacency lists and in-degrees.",
      "BFS: pop a course, count it as taken, decrement the in-degree of each dependant, and enqueue those that reach 0.",
      "If the number of taken courses equals numCourses there is no cycle (true); otherwise some courses are stuck in a cycle (false).",
    ],
    complexity: { time: "O(V + E)", space: "O(V + E)" },
    pitfalls: ["Reversing the edge direction (b → a, not a → b) only matters for the order, not for the answer, but be consistent.", "Treating an undirected cycle check as sufficient: direction matters."],
    followUps: ["Course Schedule II: return a valid order.", "Detect the cycle with DFS colouring."],
    visualize: [{ slug: "breadth-first-search", note: "The queue-driven frontier is the same mechanism; Kahn's algorithm adds in-degree counting." }],
    solution: {
      code: `function solve(numCourses, prerequisites) {
  const next = Array.from({ length: numCourses }, () => []);
  const indegree = new Array(numCourses).fill(0);
  for (const [course, prereq] of prerequisites) {
    next[prereq].push(course);          // prereq -> course
    indegree[course]++;
  }
  const queue = [];
  for (let i = 0; i < numCourses; i++) if (indegree[i] === 0) queue.push(i);
  let taken = 0;
  for (let head = 0; head < queue.length; head++) {
    taken++;
    for (const course of next[queue[head]]) {
      if (--indegree[course] === 0) queue.push(course);
    }
  }
  return taken === numCourses;
}`,
      tests: [
        { args: [2, [[1, 0]]], expected: true },
        { args: [2, [[1, 0], [0, 1]]], expected: false },
        { args: [1, []], expected: true },
        { args: [4, [[1, 0], [2, 1], [3, 2]]], expected: true },
        { args: [3, [[0, 1], [1, 2], [2, 1]]], expected: false },
        { args: [0, []], expected: true },
      ],
    },
  },
  {
    slug: "is-graph-bipartite",
    title: "Is Graph Bipartite?",
    kind: "coding",
    topic: "graphs",
    difficulty: "medium",
    pattern: "BFS two-colouring",
    summary: "Decide whether an undirected graph's nodes can be split into two sets with no edge inside a set.",
    statement:
      "Given an undirected graph as an adjacency list graph (graph[u] lists the neighbours of u), return true if the nodes can be partitioned into two independent sets A and B such that every edge connects a node in A to a node in B. The graph may be disconnected.",
    examples: [
      { input: "graph = [[1,3],[0,2],[1,3],[0,2]]", output: "true" },
      { input: "graph = [[1,2,3],[0,2],[0,1,3],[0,2]]", output: "false", note: "nodes 0, 1, 2 form a triangle" },
    ],
    hints: [
      "Try to colour the nodes with two colours so that every edge joins different colours.",
      "Colour a start node 0, then colour its neighbours 1, their neighbours 0, and so on: that is a BFS.",
      "If you ever see an edge between two nodes with the same colour, the graph is not bipartite.",
    ],
    approach: [
      "For every node that has no colour yet (so disconnected components are covered), start a BFS and give it colour 0.",
      "For each edge u → v: if v is uncoloured give it the opposite colour and enqueue it; if v has the same colour as u, return false.",
      "If every component colours successfully, return true. Equivalent: the graph has no odd cycle.",
    ],
    complexity: { time: "O(V + E)", space: "O(V)" },
    pitfalls: ["Only starting from node 0 misses other components.", "Checking colours only on dequeue instead of when scanning an edge delays detection but still works if you check every edge."],
    followUps: ["Possible Bipartition.", "Return the two sets.", "Solve it with DFS or Union-Find."],
    visualize: [{ slug: "breadth-first-search", note: "BFS levels alternate colours: nodes at even distance versus odd distance." }],
    solution: {
      code: `function solve(graph) {
  const color = new Array(graph.length).fill(-1);
  for (let start = 0; start < graph.length; start++) {
    if (color[start] !== -1) continue;           // already coloured by an earlier component
    color[start] = 0;
    const queue = [start];
    for (let head = 0; head < queue.length; head++) {
      const u = queue[head];
      for (const v of graph[u]) {
        if (color[v] === -1) { color[v] = 1 - color[u]; queue.push(v); }
        else if (color[v] === color[u]) return false;   // odd cycle
      }
    }
  }
  return true;
}`,
      tests: [
        { args: [[[1, 2, 3], [0, 2], [0, 1, 3], [0, 2]]], expected: false },
        { args: [[[1, 3], [0, 2], [1, 3], [0, 2]]], expected: true },
        { args: [[[]]], expected: true },
        { args: [[[1], [0], [3], [2]]], expected: true },
        { args: [[[1, 2], [0, 2], [0, 1]]], expected: false },
        { args: [[]], expected: true },
      ],
    },
  },
  {
    slug: "zero-one-matrix",
    title: "01 Matrix",
    kind: "coding",
    topic: "graphs",
    difficulty: "medium",
    pattern: "Multi-source BFS",
    summary: "For every cell, the distance to the nearest 0.",
    statement:
      "Given an m × n binary matrix mat, return a matrix where each cell holds the distance to the nearest 0. The distance between two adjacent cells is 1 (4-directional moves). There is at least one 0 in mat.",
    examples: [
      { input: "mat = [[0,0,0],[0,1,0],[0,0,0]]", output: "[[0,0,0],[0,1,0],[0,0,0]]" },
      { input: "mat = [[0,0,0],[0,1,0],[1,1,1]]", output: "[[0,0,0],[0,1,0],[1,2,1]]" },
    ],
    hints: [
      "Running a BFS from every 1 to find a 0 is O(m²n²). Reverse the thinking.",
      "Start from all the zeros at once and let the distance spread outward.",
      "Initialise every 1 as 'unvisited' (−1); when BFS first reaches a cell, its distance is final.",
    ],
    approach: [
      "Create a distance matrix: 0 for zeros (and enqueue them all), −1 for ones.",
      "BFS: pop a cell, and for each unvisited neighbour set dist = dist(cell) + 1 and enqueue it.",
      "Because BFS expands in order of distance, the first visit gives the shortest distance. O(m·n).",
    ],
    complexity: { time: "O(m·n)", space: "O(m·n)" },
    pitfalls: ["Doing a separate BFS per cell (too slow).", "Updating a cell's distance more than once; mark on first visit."],
    followUps: ["Walls and Gates.", "As Far from Land as Possible."],
    visualize: [{ slug: "breadth-first-search", note: "Pre-loading the queue with many sources is the multi-source version of the same BFS." }],
    solution: {
      code: `function solve(mat) {
  const rows = mat.length, cols = rows ? mat[0].length : 0;
  const dist = mat.map((row) => row.map((v) => (v === 0 ? 0 : -1)));
  const queue = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) if (mat[r][c] === 0) queue.push([r, c]);   // every zero is a source
  }
  for (let head = 0; head < queue.length; head++) {
    const [r, c] = queue[head];
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && dist[nr][nc] === -1) {
        dist[nr][nc] = dist[r][c] + 1;
        queue.push([nr, nc]);
      }
    }
  }
  return dist;
}`,
      tests: [
        { args: [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]], expected: [[0, 0, 0], [0, 1, 0], [0, 0, 0]] },
        { args: [[[0, 0, 0], [0, 1, 0], [1, 1, 1]]], expected: [[0, 0, 0], [0, 1, 0], [1, 2, 1]] },
        { args: [[[0]]], expected: [[0]] },
        { args: [[[1, 0]]], expected: [[1, 0]] },
        { args: [[[1, 1, 1], [1, 1, 1], [1, 1, 0]]], expected: [[4, 3, 2], [3, 2, 1], [2, 1, 0]] },
      ],
    },
  },
];
