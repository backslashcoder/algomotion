import { adjacencyOf, statusMap, validateGraphInput, LIMITS } from "../shared/graph";
import { listPanel, queuePanel } from "../shared/panels";

export const DAG_PRESETS = [
  {
    id: "courses",
    label: "Course prerequisites",
    value: {
      nodes: ["A", "B", "C", "D", "E", "F"],
      edges: [["A", "C"], ["B", "C"], ["B", "D"], ["C", "E"], ["D", "F"], ["E", "F"]],
      directed: true,
      positions: {
        A: { x: 0.08, y: 0.2 },
        B: { x: 0.08, y: 0.8 },
        C: { x: 0.38, y: 0.2 },
        D: { x: 0.38, y: 0.8 },
        E: { x: 0.68, y: 0.2 },
        F: { x: 0.94, y: 0.5 },
      },
    },
  },
  {
    id: "diamond",
    label: "Diamond",
    value: {
      nodes: ["S", "L", "R", "T"],
      edges: [["S", "L"], ["S", "R"], ["L", "T"], ["R", "T"]],
      directed: true,
      positions: { S: { x: 0.08, y: 0.5 }, L: { x: 0.45, y: 0.12 }, R: { x: 0.45, y: 0.88 }, T: { x: 0.92, y: 0.5 } },
    },
  },
  {
    id: "cycle",
    label: "Contains a cycle",
    value: {
      nodes: ["A", "B", "C", "D"],
      edges: [["A", "B"], ["B", "C"], ["C", "B"], ["C", "D"]],
      directed: true,
      positions: { A: { x: 0.08, y: 0.5 }, B: { x: 0.36, y: 0.5 }, C: { x: 0.64, y: 0.5 }, D: { x: 0.92, y: 0.5 } },
    },
  },
];

const panels = (queue, order) => [
  queuePanel("queue", "Queue of nodes with no unmet prerequisites", queue.map((id) => ({ id: `q${id}`, label: id })), { empty: "empty" }),
  listPanel("order", "Topological order so far", order.map((id) => ({ id: `o${id}`, label: id, tone: "done" })), { empty: "nothing yet", wide: true }),
];

export const topologicalSort = {
  id: "topological-sort",
  slug: "topological-sort",
  name: "Topological Sort (Kahn's Algorithm)",
  category: "graphs",
  technique: "topological-sort",
  difficulty: "intermediate",
  keywords: ["topological sort", "kahn", "dag", "dependencies", "prerequisites", "in-degree", "build order", "cycle detection"],
  shortDescription:
    "Orders the nodes of a directed graph so every edge points forward, by repeatedly removing nodes that have no unmet prerequisites.",
  problem:
    "Given a directed graph of dependencies, list the nodes so that every node appears after all the nodes that point to it, or report that a cycle makes this impossible.",
  whenToUse:
    "Build systems, course scheduling, task pipelines, package installation: anywhere “A must happen before B”. A leftover set of nodes at the end means the dependencies contain a cycle.",
  complexity: {
    time: { best: "O(V + E)", average: "O(V + E)", worst: "O(V + E)" },
    space: "O(V)",
  },
  visualization: {
    type: "graph",
    config: {
      strips: false,
      legend: [
        { role: "unvisited", label: "Waiting on prerequisites (in: k)", color: null },
        { role: "queued", label: "Ready (in-degree 0)", color: "compare", dashed: true },
        { role: "current", label: "Being output", color: "active" },
        { role: "visited", label: "In the order", color: "done" },
      ],
    },
  },
  inputEditor: "graph",
  pseudocode: [
    { id: "proc", text: "procedure topoSort(G)", indent: 0 },
    { id: "indegree", text: "compute in-degree of every node", indent: 1 },
    { id: "seed", text: "queue ← all nodes with in-degree 0", indent: 1 },
    { id: "loop", text: "while the queue is not empty: u ← dequeue()", indent: 1 },
    { id: "output", text: "append u to the order", indent: 2 },
    { id: "decrement", text: "for each edge u → v: in-degree[v]−−", indent: 2 },
    { id: "ready", text: "if in-degree[v] = 0: enqueue(v)", indent: 3 },
    { id: "check", text: "if the order has fewer than V nodes: a cycle exists", indent: 1 },
  ],
  metrics: [
    { key: "output", label: "Nodes ordered", description: "Nodes placed in the order so far." },
    { key: "edgesRemoved", label: "Edges removed", description: "Dependency edges satisfied (in-degree decrements)." },
    { key: "queuePeak", label: "Largest queue", description: "Most ready nodes waiting at once." },
  ],
  input: {
    defaultValue: DAG_PRESETS[0].value,
    limits: { maxNodes: LIMITS.maxNodes, maxEdges: LIMITS.maxEdges },
    presets: DAG_PRESETS,
    forceDirected: true,
    noStart: true,
    validate: (raw) => validateGraphInput(raw, { forceDirected: true, noStart: true }),
  },
  describeInput: ({ nodes, edges }) =>
    `Order ${nodes.length} nodes so that every one of the ${edges.length} directed edges (prerequisite → dependent) points forward. A node's in-degree is how many prerequisites it still waits for.`,
  createInitialState({ nodes, edges, directed, positions }) {
    const indegree = Object.fromEntries(nodes.map((id) => [id, 0]));
    for (const [, to] of edges) indegree[to] += 1;
    return {
      graph: { nodes, edges, directed, start: null, positions: positions ?? null },
      status: statusMap(nodes),
      labels: Object.fromEntries(nodes.map((id) => [id, `in: ${indegree[id]}`])),
      treeEdges: [],
      panels: panels([], []),
    };
  },

  run({ nodes, edges, directed }, tracer) {
    const adjacency = adjacencyOf({ nodes, edges, directed });
    const indegree = Object.fromEntries(nodes.map((id) => [id, 0]));
    for (const [, to] of edges) indegree[to] += 1;
    const status = statusMap(nodes);
    const queue = [];
    const order = [];
    let peak = 0;
    const snapshot = () => ({
      status: { ...status },
      labels: Object.fromEntries(nodes.map((id) => [id, status[id] === "visited" ? "✓" : `in: ${indegree[id]}`])),
      panels: panels(queue, order),
    });

    tracer.emit({
      type: "indegrees",
      line: "indegree",
      explanation: `Count each node's in-degree (the number of edges pointing at it). Nodes with in-degree 0 have no prerequisites.`,
      patch: snapshot(),
      variables: Object.fromEntries(nodes.map((id) => [`in(${id})`, indegree[id]])),
    });

    for (const id of nodes) {
      if (indegree[id] === 0) {
        queue.push(id);
        status[id] = "queued";
        peak = Math.max(peak, queue.length);
        tracer.setMetric("queuePeak", peak);
        tracer.emit({
          type: "seed",
          line: "seed",
          explanation: `${id} has in-degree 0, so it is ready. Add it to the queue.`,
          patch: snapshot(),
          focus: { current: id },
        });
      }
    }
    if (queue.length === 0) {
      tracer.emit({
        type: "no-sources",
        line: "seed",
        explanation: `Every node has at least one prerequisite, so nothing is ready to start: the graph must contain a cycle.`,
      });
    }

    while (queue.length > 0) {
      const u = queue.shift();
      order.push(u);
      status[u] = "visited";
      tracer.count("output");
      tracer.emit({
        type: "output",
        line: "output",
        explanation: `Take ${u} from the queue and place it at position ${order.length} of the order. Every prerequisite of ${u} is already in the order.`,
        patch: snapshot(),
        focus: { current: u },
        variables: { u, position: order.length },
      });

      const outgoing = adjacency.get(u);
      if (outgoing.length === 0) {
        tracer.emit({
          type: "no-outgoing",
          line: "decrement",
          explanation: `${u} has no outgoing edges, so nothing becomes ready because of it.`,
          focus: { current: u },
        });
      }
      for (const { to: v } of outgoing) {
        indegree[v] -= 1;
        tracer.count("edgesRemoved");
        const ready = indegree[v] === 0;
        if (ready) {
          queue.push(v);
          status[v] = "queued";
          peak = Math.max(peak, queue.length);
          tracer.setMetric("queuePeak", peak);
        }
        tracer.emit({
          type: ready ? "ready" : "decrement",
          line: ready ? "ready" : "decrement",
          explanation: ready
            ? `Remove the edge ${u} → ${v}: ${v}'s in-degree drops to 0, so all its prerequisites are done. Enqueue ${v}.`
            : `Remove the edge ${u} → ${v}: ${v}'s in-degree drops to ${indegree[v]}. It still waits for ${indegree[v]} more prerequisite${indegree[v] === 1 ? "" : "s"}.`,
          patch: snapshot(),
          focus: { current: u, examining: [u, v] },
          variables: { u, v, "in-degree": indegree[v] },
        });
      }
    }

    const remaining = nodes.filter((id) => status[id] !== "visited");
    tracer.emit({
      type: "complete",
      line: "check",
      explanation:
        remaining.length === 0
          ? `Done: a valid order is ${order.join(" → ")}. Every edge points from an earlier node to a later one.`
          : `Cycle detected: ${remaining.join(", ")} could never reach in-degree 0 because they wait on each other. Only ${order.length} of ${nodes.length} nodes could be ordered${order.length ? ` (${order.join(" → ")})` : ""}, so no valid order exists.`,
      patch: snapshot(),
    });
    return { order, hasCycle: remaining.length > 0, remaining };
  },
};
