/** Interview questions: DFS, shortest paths, topological order and Union-Find. */
export const graphAlgorithmQuestions = [
  {
    slug: "find-if-path-exists",
    title: "Find if Path Exists in Graph",
    kind: "coding",
    topic: "graph-algorithms",
    difficulty: "easy",
    pattern: "DFS reachability",
    summary: "Decide whether two nodes of an undirected graph are connected.",
    statement:
      "There is an undirected graph with n nodes labelled 0 to n-1 and a list of edges. Return true if there is a path from source to destination.",
    examples: [
      { input: "n = 3, edges = [[0,1],[1,2],[2,0]], source = 0, destination = 2", output: "true" },
      { input: "n = 6, edges = [[0,1],[0,2],[3,5],[5,4],[4,3]], source = 0, destination = 5", output: "false" },
    ],
    hints: [
      "Build an adjacency list first.",
      "Explore from the source, never revisiting a node.",
      "Stop as soon as you reach the destination.",
    ],
    approach: [
      "Build adjacency lists for both directions of each edge.",
      "DFS (iterative with a stack) from source, marking nodes visited when pushed.",
      "Return true if destination is reached. O(V + E) time and space.",
    ],
    complexity: { time: "O(V + E)", space: "O(V + E)" },
    pitfalls: ["Treating the graph as directed.", "Not marking visited, so cycles loop forever.", "Forgetting that source may equal destination."],
    followUps: ["Return the path itself.", "Many queries on the same graph: Union-Find.", "Directed graphs."],
    visualize: [{ slug: "depth-first-search", note: "DFS dives along one branch before backtracking: the exploration shown here." }],
    solution: {
      code: `function solve(n, edges, source, destination) {
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    adj[b].push(a);
  }
  const seen = new Array(n).fill(false);
  const stack = [source];
  seen[source] = true;
  while (stack.length > 0) {
    const node = stack.pop();
    if (node === destination) return true;
    for (const next of adj[node]) {
      if (!seen[next]) {
        seen[next] = true;
        stack.push(next);
      }
    }
  }
  return false;
}`,
      tests: [
        { args: [3, [[0, 1], [1, 2], [2, 0]], 0, 2], expected: true },
        { args: [6, [[0, 1], [0, 2], [3, 5], [5, 4], [4, 3]], 0, 5], expected: false },
        { args: [1, [], 0, 0], expected: true },
        { args: [2, [], 0, 1], expected: false },
        { args: [4, [[0, 1], [2, 3]], 1, 0], expected: true },
      ],
    },
  },
  {
    slug: "max-area-of-island",
    title: "Max Area of Island",
    kind: "coding",
    topic: "graph-algorithms",
    difficulty: "medium",
    pattern: "DFS flood fill returning a size",
    summary: "Find the size of the largest group of connected land cells in a grid.",
    statement:
      "Given an m × n binary grid where 1 is land and 0 is water, return the area (number of cells) of the largest island. Cells connect horizontally and vertically. If there is no land, return 0.",
    examples: [
      { input: "grid = [[1,1,0],[1,0,0],[0,0,1]]", output: "3" },
      { input: "grid = [[0,0]]", output: "0" },
    ],
    hints: [
      "This is Number of Islands, but you need each island's size.",
      "A DFS from a land cell can return the number of cells it reaches.",
      "Mark cells as visited so none is counted twice.",
    ],
    approach: [
      "Scan every cell. When you find unvisited land, run a DFS that returns 1 + the sizes of its unvisited land neighbours.",
      "Mark cells visited as you enter them (write 0 into a copy of the grid).",
      "Keep the maximum of all island sizes. O(m·n).",
    ],
    complexity: { time: "O(m·n)", space: "O(m·n) for the visited copy and recursion" },
    pitfalls: ["Counting a cell twice because it was not marked on entry.", "Mutating the caller's grid.", "Returning the island count instead of the largest size."],
    followUps: ["Number of Islands (count them).", "Surrounded Regions.", "Use an explicit stack to avoid deep recursion."],
    visualize: [{ slug: "depth-first-search", note: "The same dive-and-backtrack exploration, here on an implicit grid graph." }],
    solution: {
      code: `function solve(grid) {
  const g = grid.map((row) => [...row]);
  const rows = g.length;
  const cols = rows === 0 ? 0 : g[0].length;
  function fill(r, c) {
    if (r < 0 || c < 0 || r >= rows || c >= cols || g[r][c] !== 1) return 0;
    g[r][c] = 0; // mark visited
    return 1 + fill(r + 1, c) + fill(r - 1, c) + fill(r, c + 1) + fill(r, c - 1);
  }
  let best = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      best = Math.max(best, fill(r, c));
    }
  }
  return best;
}`,
      tests: [
        { args: [[[1, 1, 0], [1, 0, 0], [0, 0, 1]]], expected: 3 },
        { args: [[[0, 0]]], expected: 0 },
        { args: [[[1]]], expected: 1 },
        { args: [[[1, 0, 1], [1, 1, 1]]], expected: 5 },
        { args: [[]], expected: 0 },
        { args: [[[1, 0, 1, 1], [0, 0, 0, 1]]], expected: 3 },
      ],
    },
  },
  {
    slug: "number-of-provinces",
    title: "Number of Provinces",
    kind: "coding",
    topic: "graph-algorithms",
    difficulty: "medium",
    pattern: "Union-Find on an adjacency matrix",
    summary: "Count groups of directly or indirectly connected cities.",
    statement:
      "There are n cities. You are given an n × n matrix isConnected where isConnected[i][j] = 1 means cities i and j are directly connected. A province is a group of cities connected directly or indirectly. Return the number of provinces.",
    examples: [
      { input: "isConnected = [[1,1,0],[1,1,0],[0,0,1]]", output: "2" },
      { input: "isConnected = [[1,0,0],[0,1,0],[0,0,1]]", output: "3" },
    ],
    hints: [
      "Each province is a connected component.",
      "Start with every city in its own set. Each direct connection may merge two sets.",
      "Every successful merge reduces the number of components by one.",
    ],
    approach: [
      "Initialise parent[i] = i and components = n.",
      "For every pair (i, j) with isConnected[i][j] = 1, find both roots; if different, link them and decrement components.",
      "Use path compression (and union by size) so find is nearly constant. Return components. O(n² α(n))."
    ],
    complexity: { time: "O(n² · α(n))", space: "O(n)" },
    pitfalls: ["Counting rows instead of components.", "Forgetting path compression, so find becomes O(n).", "Treating the matrix as an edge list."],
    followUps: ["Solve it with DFS or BFS instead.", "Number of Connected Components in an Undirected Graph.", "Accounts Merge."],
    visualize: [{ slug: "union-find", note: "Union and find with path compression: watch components merge as edges arrive." }],
    solution: {
      code: `function solve(isConnected) {
  const n = isConnected.length;
  const parent = Array.from({ length: n }, (_, i) => i);
  function find(x) {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]; // path compression (halving)
      x = parent[x];
    }
    return x;
  }
  let components = n;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (isConnected[i][j] === 1) {
        const a = find(i), b = find(j);
        if (a !== b) {
          parent[a] = b;
          components--;
        }
      }
    }
  }
  return components;
}`,
      tests: [
        { args: [[[1, 1, 0], [1, 1, 0], [0, 0, 1]]], expected: 2 },
        { args: [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]], expected: 3 },
        { args: [[[1]]], expected: 1 },
        { args: [[[1, 1, 1], [1, 1, 1], [1, 1, 1]]], expected: 1 },
        { args: [[[1, 0, 1], [0, 1, 0], [1, 0, 1]]], expected: 2 },
      ],
    },
  },
  {
    slug: "redundant-connection",
    title: "Redundant Connection",
    kind: "coding",
    topic: "graph-algorithms",
    difficulty: "medium",
    pattern: "Union-Find cycle detection",
    summary: "Find the edge whose addition turns a tree into a graph with a cycle.",
    statement:
      "A tree with n nodes (labelled 1 to n) had one extra edge added, creating exactly one cycle. Given the list of edges in the order they were added, return the edge that can be removed so the result is a tree. If several answers exist, return the one that appears last in the input.",
    examples: [
      { input: "edges = [[1,2],[1,3],[2,3]]", output: "[2,3]" },
      { input: "edges = [[1,2],[2,3],[3,4],[1,4],[1,5]]", output: "[1,4]" },
    ],
    hints: [
      "Adding an edge between two nodes already connected creates a cycle.",
      "How can you check 'already connected' quickly as edges arrive?",
      "Union-Find: if both endpoints share a root, this edge is the redundant one.",
    ],
    approach: [
      "Initialise Union-Find over nodes 1..n.",
      "Process edges in order. If find(a) === find(b), return [a, b]; otherwise union them.",
      "Because the cycle is created exactly when its last edge arrives, the first edge that closes a cycle is the answer. O(n α(n))."
    ],
    complexity: { time: "O(n · α(n))", space: "O(n)" },
    pitfalls: ["Using DFS from scratch for every edge (O(n²)).", "Off-by-one with 1-indexed nodes.", "Returning the wrong edge of the cycle (it must be the one that closes it, in input order)."],
    followUps: ["Redundant Connection II (directed graph).", "Detect a cycle in an undirected graph in general.", "Kruskal's minimum spanning tree uses the same loop."],
    visualize: [{ slug: "union-find", note: "An edge whose endpoints already share a root is exactly the cycle-closing edge." }],
    solution: {
      code: `function solve(edges) {
  const n = edges.length;
  const parent = Array.from({ length: n + 1 }, (_, i) => i);
  function find(x) {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  }
  for (const [a, b] of edges) {
    const ra = find(a), rb = find(b);
    if (ra === rb) return [a, b];
    parent[ra] = rb;
  }
  return [];
}`,
      tests: [
        { args: [[[1, 2], [1, 3], [2, 3]]], expected: [2, 3] },
        { args: [[[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]], expected: [1, 4] },
        { args: [[[1, 2], [2, 3], [1, 3]]], expected: [1, 3] },
        { args: [[[1, 2], [1, 3], [3, 4], [2, 4]]], expected: [2, 4] },
        { args: [[[1, 2], [2, 3], [3, 1], [1, 4]]], expected: [3, 1] },
      ],
    },
  },
  {
    slug: "network-delay-time",
    title: "Network Delay Time",
    kind: "coding",
    topic: "graph-algorithms",
    difficulty: "medium",
    pattern: "Dijkstra with a min-heap",
    summary: "Find how long a signal takes to reach every node of a weighted directed graph.",
    statement:
      "You are given a directed weighted graph with n nodes labelled 1 to n and a list times where times[i] = [u, v, w] is an edge from u to v taking w units. A signal is sent from node k. Return the time it takes for all nodes to receive it, or -1 if some node cannot be reached.",
    examples: [
      { input: "times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2", output: "2" },
      { input: "times = [[1,2,1]], n = 2, k = 2", output: "-1" },
    ],
    hints: [
      "You want the shortest distance from k to every node. All weights are non-negative.",
      "Always expand the closest unfinished node next.",
      "A min-heap keyed by distance gives you that node in O(log n).",
    ],
    approach: [
      "Build adjacency lists. Set dist[k] = 0 and all others Infinity. Push (0, k) onto a min-heap.",
      "Pop the smallest (d, u). Skip it if d > dist[u] (stale). Otherwise relax each edge u -> v: if d + w < dist[v], update and push.",
      "The answer is the largest distance, or -1 if any distance is still Infinity. O((V + E) log V)."
    ],
    complexity: { time: "O((V + E) log V)", space: "O(V + E)" },
    pitfalls: ["Using Dijkstra with negative weights.", "Forgetting the stale-entry check, which is correct but slow.", "Returning the sum instead of the maximum of the distances."],
    followUps: ["Cheapest Flights Within K Stops (Bellman-Ford).", "Path with Maximum Probability.", "Print the actual shortest path."],
    visualize: [{ slug: "dijkstra", note: "Watch the priority queue pick the closest node and relax its outgoing edges." }],
    solution: {
      code: `function solve(times, n, k) {
  const adj = Array.from({ length: n + 1 }, () => []);
  for (const [u, v, w] of times) adj[u].push([v, w]);
  const dist = new Array(n + 1).fill(Infinity);
  dist[k] = 0;
  const heap = [[0, k]]; // [distance, node], a binary min-heap
  const push = (item) => {
    heap.push(item);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        let s = i;
        const l = 2 * i + 1, r = l + 1;
        if (l < heap.length && heap[l][0] < heap[s][0]) s = l;
        if (r < heap.length && heap[r][0] < heap[s][0]) s = r;
        if (s === i) break;
        [heap[s], heap[i]] = [heap[i], heap[s]];
        i = s;
      }
    }
    return top;
  };
  while (heap.length > 0) {
    const [d, u] = pop();
    if (d > dist[u]) continue; // stale entry
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w;
        push([dist[v], v]);
      }
    }
  }
  const worst = Math.max(...dist.slice(1));
  return worst === Infinity ? -1 : worst;
}`,
      tests: [
        { args: [[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2], expected: 2 },
        { args: [[[1, 2, 1]], 2, 1], expected: 1 },
        { args: [[[1, 2, 1]], 2, 2], expected: -1 },
        { args: [[[1, 2, 1], [2, 3, 2], [1, 3, 4]], 3, 1], expected: 3 },
        { args: [[[1, 2, 1], [2, 1, 3]], 2, 2], expected: 3 },
        { args: [[], 1, 1], expected: 0 },
      ],
    },
  },
  {
    slug: "parallel-courses",
    title: "Parallel Courses",
    kind: "coding",
    topic: "graph-algorithms",
    difficulty: "medium",
    pattern: "Topological sort by levels (Kahn's algorithm)",
    summary: "Find the minimum number of semesters to finish all courses given prerequisites, or detect an impossible cycle.",
    statement:
      "There are n courses labelled 1 to n and relations [prev, next] meaning prev must be completed before next. In one semester you can take any number of courses whose prerequisites were all completed in earlier semesters. Return the minimum number of semesters to finish all courses, or -1 if there is a cycle.",
    examples: [
      { input: "n = 3, relations = [[1,3],[2,3]]", output: "2" },
      { input: "n = 3, relations = [[1,2],[2,3],[3,1]]", output: "-1" },
    ],
    hints: [
      "Courses with no prerequisites can be taken right away.",
      "After taking them, which new courses become available?",
      "Process the graph level by level and count the levels. If some courses are never available, there is a cycle.",
    ],
    approach: [
      "Compute the in-degree (number of prerequisites) of every course and build adjacency lists.",
      "Start a queue with all in-degree-0 courses. Each round (one semester) takes the whole current queue and lowers the in-degree of their dependants; those reaching 0 form the next round.",
      "If all n courses were taken return the number of rounds, otherwise -1. O(V + E)."
    ],
    complexity: { time: "O(V + E)", space: "O(V + E)" },
    pitfalls: ["Not processing a full level at a time, so rounds are miscounted.", "Not detecting cycles (count how many courses were taken).", "Mixing up the direction of prev and next."],
    followUps: ["Course Schedule II: output one valid order.", "Longest path in a DAG.", "Alien Dictionary."],
    visualize: [{ slug: "topological-sort", note: "Watch in-degrees drop to zero as courses are taken in order." }],
    solution: {
      code: `function solve(n, relations) {
  const adj = Array.from({ length: n + 1 }, () => []);
  const indegree = new Array(n + 1).fill(0);
  for (const [prev, next] of relations) {
    adj[prev].push(next);
    indegree[next]++;
  }
  let level = [];
  for (let c = 1; c <= n; c++) if (indegree[c] === 0) level.push(c);
  let taken = 0;
  let semesters = 0;
  while (level.length > 0) {
    semesters++;
    const nextLevel = [];
    for (const course of level) {
      taken++;
      for (const dependant of adj[course]) {
        if (--indegree[dependant] === 0) nextLevel.push(dependant);
      }
    }
    level = nextLevel;
  }
  return taken === n ? semesters : -1;
}`,
      tests: [
        { args: [3, [[1, 3], [2, 3]]], expected: 2 },
        { args: [3, [[1, 2], [2, 3], [3, 1]]], expected: -1 },
        { args: [1, []], expected: 1 },
        { args: [4, [[2, 1], [3, 1], [1, 4]]], expected: 3 },
        { args: [5, []], expected: 1 },
        { args: [4, [[1, 2], [2, 3], [3, 4]]], expected: 4 },
      ],
    },
  },
  {
    slug: "number-of-connected-components",
    title: "Number of Connected Components in an Undirected Graph",
    kind: "coding",
    topic: "graph-algorithms",
    difficulty: "medium",
    pattern: "Union-Find on an edge list",
    summary: "Count the connected components of an undirected graph given as an edge list.",
    statement:
      "You are given n nodes labelled 0 to n-1 and a list of undirected edges. Return the number of connected components.",
    examples: [
      { input: "n = 5, edges = [[0,1],[1,2],[3,4]]", output: "2" },
      { input: "n = 5, edges = [[0,1],[1,2],[2,3],[3,4]]", output: "1" },
    ],
    hints: [
      "Start by assuming every node is its own component.",
      "What happens to the count when an edge joins two different components?",
      "What if the edge's endpoints are already in the same component?",
    ],
    approach: [
      "Union-Find with components = n.",
      "For each edge, find both roots. If they differ, union them and decrement components.",
      "Return components. O(n + E α(n))."
    ],
    complexity: { time: "O(n + E · α(n))", space: "O(n)" },
    pitfalls: ["Decrementing when the edge closes a cycle (same root).", "Forgetting isolated nodes are components too.", "Not compressing paths."],
    followUps: ["Solve it with DFS or BFS.", "Graph Valid Tree.", "Make it work for edges arriving over time."],
    visualize: [{ slug: "union-find", note: "Each successful union reduces the number of distinct coloured sets by one." }],
    solution: {
      code: `function solve(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i);
  function find(x) {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  }
  let components = n;
  for (const [a, b] of edges) {
    const ra = find(a), rb = find(b);
    if (ra !== rb) {
      parent[ra] = rb;
      components--;
    }
  }
  return components;
}`,
      tests: [
        { args: [5, [[0, 1], [1, 2], [3, 4]]], expected: 2 },
        { args: [5, [[0, 1], [1, 2], [2, 3], [3, 4]]], expected: 1 },
        { args: [3, []], expected: 3 },
        { args: [1, []], expected: 1 },
        { args: [4, [[0, 1], [2, 3], [1, 2]]], expected: 1 },
        { args: [4, [[0, 1], [1, 0], [0, 1]]], expected: 3 },
      ],
    },
  },
  {
    slug: "dfs-or-bfs",
    title: "When should you use DFS instead of BFS?",
    kind: "concept",
    topic: "graph-algorithms",
    difficulty: "easy",
    pattern: "Graph traversal choice",
    summary: "Compare depth-first and breadth-first search by what they find, what they cost, and when each fits.",
    answer: {
      short:
        "Both visit every reachable node in O(V + E). BFS explores by distance, so it finds shortest paths in unweighted graphs; DFS dives deep and backtracks, which suits cycle detection, topological ordering, connected components and exhaustive search, and often needs less memory on wide graphs.",
      points: [
        "BFS uses a queue and finds the fewest-edges path; its memory is the width of the frontier.",
        "DFS uses a stack (or recursion) and its memory is the depth of the path, which can be tiny on bushy graphs but huge on long chains.",
        "DFS gives start and finish times, which power topological sort and detecting cycles in directed graphs.",
        "Use BFS for shortest paths on unweighted graphs, level-order output and multi-source spreading (rotting oranges).",
        "Recursive DFS can overflow the call stack on deep inputs; switch to an explicit stack.",
        "For weighted edges neither is enough: use Dijkstra (non-negative) or Bellman-Ford (negative).",
      ],
    },
    followUps: ["Detect a cycle in a directed graph with DFS colours.", "Why does BFS give shortest paths but DFS does not?", "Iterative DFS pitfalls: when do you mark a node visited?"],
    visualize: [
      { slug: "depth-first-search", note: "Follow one branch to its end, then backtrack." },
      { slug: "breadth-first-search", note: "Expand the frontier layer by layer using a queue." },
    ],
  },
  {
    slug: "dijkstra-negative-edges",
    title: "Why does Dijkstra's algorithm fail with negative edge weights?",
    kind: "concept",
    topic: "graph-algorithms",
    difficulty: "medium",
    pattern: "Shortest paths: Dijkstra versus Bellman-Ford",
    summary: "Explain the greedy assumption behind Dijkstra and what to use when edges can be negative.",
    answer: {
      short:
        "Dijkstra finalises the closest unfinished node, assuming nothing found later can make its distance shorter. That holds only when all edge weights are non-negative; a negative edge can later reduce an already-finalised distance, so the result may be wrong. Use Bellman-Ford when weights can be negative.",
      points: [
        "Greedy invariant: once a node is popped from the priority queue, its distance is final.",
        "A negative edge breaks the invariant: a longer-looking route can end up cheaper after a negative hop.",
        "Bellman-Ford relaxes every edge V - 1 times in O(V·E) and can also detect negative cycles.",
        "With a negative cycle, shortest paths are undefined (you can loop forever to reduce the cost).",
        "Adding a constant to every weight does not fix it, because paths with more edges are penalised more.",
        "Dijkstra with a binary heap is O((V + E) log V); BFS is the special case where all weights equal 1.",
      ],
    },
    followUps: ["Johnson's algorithm for all-pairs with negative edges.", "Detect a negative cycle.", "A* search: Dijkstra with a heuristic."],
    visualize: [{ slug: "dijkstra", note: "Watch the priority queue finalise nodes in increasing order of distance." }],
  },
];
