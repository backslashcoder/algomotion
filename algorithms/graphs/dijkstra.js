import { adjacencyOf, statusMap, validateGraphInput, LIMITS } from "../shared/graph";
import { listPanel, queuePanel } from "../shared/panels";

export const WEIGHTED_PRESETS = [
  {
    id: "classic",
    label: "Classic",
    value: {
      nodes: ["A", "B", "C", "D", "E", "F"],
      edges: [["A", "B", 7], ["A", "C", 9], ["A", "F", 14], ["B", "C", 10], ["B", "D", 15], ["C", "D", 11], ["C", "F", 2], ["D", "E", 6], ["E", "F", 9]],
      directed: false,
      weighted: true,
      start: "A",
      positions: {
        A: { x: 0.08, y: 0.5 },
        B: { x: 0.3, y: 0.12 },
        C: { x: 0.34, y: 0.62 },
        D: { x: 0.68, y: 0.14 },
        E: { x: 0.92, y: 0.5 },
        F: { x: 0.62, y: 0.9 },
      },
    },
  },
  {
    id: "shortcut",
    label: "Longer path is shorter",
    value: {
      nodes: ["S", "A", "B", "T"],
      edges: [["S", "T", 10], ["S", "A", 2], ["A", "B", 3], ["B", "T", 1]],
      directed: false,
      weighted: true,
      start: "S",
      positions: { S: { x: 0.08, y: 0.5 }, A: { x: 0.36, y: 0.12 }, B: { x: 0.66, y: 0.12 }, T: { x: 0.92, y: 0.5 } },
    },
  },
  {
    id: "disconnected",
    label: "Unreachable node",
    value: {
      nodes: ["A", "B", "C", "D"],
      edges: [["A", "B", 4], ["B", "C", 1], ["D", "C", 6]],
      directed: true,
      weighted: true,
      start: "A",
      positions: { A: { x: 0.08, y: 0.5 }, B: { x: 0.4, y: 0.5 }, C: { x: 0.72, y: 0.5 }, D: { x: 0.9, y: 0.9 } },
    },
  },
];

const fmt = (d) => (d === Infinity ? "∞" : String(d));

const pqPanel = (pq) =>
  queuePanel(
    "pq",
    "Priority queue (smallest distance first)",
    pq.map(({ seq, node, d }) => ({ id: `q${seq}`, label: node, sub: `d=${d}` })),
    { empty: "empty" },
  );

const settledPanel = (settled) =>
  listPanel(
    "settled",
    "Settled (final distance)",
    settled.map(({ node, d }, i) => ({ id: `d${i}`, label: node, sub: String(d), tone: "done" })),
    { empty: "nothing settled yet" },
  );

export const dijkstra = {
  id: "dijkstra",
  slug: "dijkstra",
  name: "Dijkstra's Shortest Path",
  category: "graphs",
  technique: "shortest-path",
  difficulty: "advanced",
  keywords: ["dijkstra", "shortest path", "weighted graph", "priority queue", "greedy", "relaxation", "distance"],
  shortDescription:
    "Finds the cheapest route from a start node to every other node in a weighted graph by always settling the closest unfinished node.",
  problem:
    "Given a graph whose edges have positive weights and a start node, find the minimum total weight of a path from the start to every node.",
  whenToUse:
    "Maps and routing, network latency, any “cheapest way to get there” problem with non-negative costs. BFS only works when every edge costs the same; Dijkstra generalises it with a priority queue. It fails with negative weights.",
  complexity: {
    time: { best: "O((V + E) log V)", average: "O((V + E) log V)", worst: "O((V + E) log V)" },
    space: "O(V)",
  },
  visualization: {
    type: "graph",
    config: {
      strips: false,
      legend: [
        { role: "unvisited", label: "Distance still ∞", color: null },
        { role: "queued", label: "Tentative distance (in queue)", color: "compare", dashed: true },
        { role: "current", label: "Being settled", color: "active" },
        { role: "visited", label: "Settled (final)", color: "done" },
      ],
    },
  },
  inputEditor: "graph",
  pseudocode: [
    { id: "proc", text: "procedure Dijkstra(G, start)", indent: 0 },
    { id: "init", text: "dist[v] ← ∞ for all v; dist[start] ← 0; push (start, 0)", indent: 1 },
    { id: "extract", text: "while the queue is not empty: (u, d) ← pop smallest", indent: 1 },
    { id: "stale", text: "if u is already settled: skip", indent: 2 },
    { id: "settle", text: "settle u: dist[u] is final", indent: 2 },
    { id: "relax", text: "for each edge (u, v, w): if dist[u] + w < dist[v]", indent: 2 },
    { id: "improve", text: "dist[v] ← dist[u] + w; push (v, dist[v])", indent: 3 },
  ],
  metrics: [
    { key: "settled", label: "Nodes settled", description: "Nodes whose shortest distance is final." },
    { key: "relaxations", label: "Edges relaxed", description: "Edges examined from a settled node." },
    { key: "improvements", label: "Distance updates", description: "Times a shorter path to a node was found." },
    { key: "queuePeak", label: "Largest queue", description: "Most entries waiting in the priority queue at once." },
  ],
  input: {
    defaultValue: WEIGHTED_PRESETS[0].value,
    limits: { maxNodes: LIMITS.maxNodes, maxEdges: LIMITS.maxEdges },
    weighted: true,
    presets: WEIGHTED_PRESETS,
    validate: (raw) => validateGraphInput(raw, { weighted: true }),
  },
  describeInput: ({ nodes, edges, start }) =>
    `Find the shortest distance from ${start} to every node in a weighted graph with ${nodes.length} nodes and ${edges.length} edges. All distances start at ∞ except the start.`,
  createInitialState: ({ nodes, edges, directed, start, positions }) => ({
    graph: { nodes, edges, directed, weighted: true, start, positions: positions ?? null },
    status: statusMap(nodes),
    labels: Object.fromEntries(nodes.map((id) => [id, id === start ? "0" : "∞"])),
    treeEdges: [],
    panels: [pqPanel([]), settledPanel([])],
  }),

  run({ nodes, edges, directed, start }, tracer) {
    const adjacency = adjacencyOf({ nodes, edges, directed });
    const index = new Map(nodes.map((id, i) => [id, i]));
    const dist = Object.fromEntries(nodes.map((id) => [id, Infinity]));
    const parent = {};
    const status = statusMap(nodes);
    const settledList = [];
    const settled = new Set();
    const treeEdges = [];
    let pq = [];
    let seq = 0;
    dist[start] = 0;
    status[start] = "queued";
    pq.push({ seq: seq++, node: start, d: 0 });
    let peak = 1;
    tracer.setMetric("queuePeak", peak);

    const snapshot = () => ({
      status: { ...status },
      labels: Object.fromEntries(nodes.map((id) => [id, fmt(dist[id])])),
      treeEdges: treeEdges.map((e) => [...e]),
      panels: [pqPanel(pq), settledPanel(settledList)],
    });

    tracer.emit({
      type: "init",
      line: "init",
      explanation: `Set dist[${start}] = 0 and every other distance to ∞. Put ${start} in the priority queue.`,
      patch: snapshot(),
      focus: { current: start },
    });

    while (pq.length > 0) {
      // pop the smallest (distance, then node order): a binary heap would do this in O(log n)
      pq.sort((x, y) => x.d - y.d || index.get(x.node) - index.get(y.node) || x.seq - y.seq);
      const { node: u, d } = pq.shift();

      if (settled.has(u)) {
        tracer.emit({
          type: "stale",
          line: "stale",
          explanation: `Pop (${u}, ${d}): ${u} was already settled with a distance of ${dist[u]}, so this older entry is out of date. Skip it.`,
          patch: snapshot(),
          focus: {},
          variables: { u, d },
        });
        continue;
      }

      settled.add(u);
      settledList.push({ node: u, d });
      status[u] = "visited";
      tracer.count("settled");
      tracer.emit({
        type: "settle",
        line: "settle",
        explanation: `Pop (${u}, ${d}): ${u} is the closest unsettled node, so no other route can beat ${d}. Its distance is final.`,
        patch: snapshot(),
        focus: { current: u },
        variables: { u, "dist[u]": d },
      });

      for (const { to: v, weight } of adjacency.get(u)) {
        tracer.count("relaxations");
        const candidate = d + weight;
        if (settled.has(v)) {
          tracer.emit({
            type: "relax-skip",
            line: "relax",
            explanation: `Edge ${u} → ${v} (weight ${weight}): ${v} is already settled with distance ${dist[v]}, so there is nothing to improve.`,
            focus: { current: u, examining: [u, v] },
            variables: { u, v, weight },
          });
        } else if (candidate < dist[v]) {
          const before = dist[v];
          dist[v] = candidate;
          if (parent[v] !== undefined) {
            const old = treeEdges.findIndex(([, to]) => to === v);
            if (old >= 0) treeEdges.splice(old, 1);
          }
          parent[v] = u;
          treeEdges.push([u, v]);
          status[v] = "queued";
          pq.push({ seq: seq++, node: v, d: candidate });
          tracer.count("improvements");
          peak = Math.max(peak, pq.length);
          tracer.setMetric("queuePeak", peak);
          tracer.emit({
            type: "improve",
            line: "improve",
            explanation: `Edge ${u} → ${v} (weight ${weight}): going through ${u} costs ${d} + ${weight} = ${candidate}, better than ${fmt(before)}. Update dist[${v}] and add it to the queue.`,
            patch: snapshot(),
            focus: { current: u, examining: [u, v] },
            variables: { u, v, weight, candidate, previous: fmt(before) },
          });
        } else {
          tracer.emit({
            type: "relax-keep",
            line: "relax",
            explanation: `Edge ${u} → ${v} (weight ${weight}): going through ${u} costs ${d} + ${weight} = ${candidate}, which is no better than the current ${fmt(dist[v])}. Keep it.`,
            focus: { current: u, examining: [u, v] },
            variables: { u, v, weight, candidate },
          });
        }
      }
    }

    const unreachable = nodes.filter((id) => dist[id] === Infinity);
    tracer.emit({
      type: "complete",
      line: "extract",
      explanation: `Done. Shortest distances from ${start}: ${nodes.map((id) => `${id}=${fmt(dist[id])}`).join(", ")}.${unreachable.length ? ` ${unreachable.join(", ")} cannot be reached.` : ""}`,
      patch: snapshot(),
    });
    return { dist, parent, unreachable };
  },
};
