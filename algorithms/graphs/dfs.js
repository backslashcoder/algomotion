import { GRAPH_PRESETS } from "./bfs";
import { adjacencyOf, statusMap, validateGraphInput, LIMITS } from "../shared/graph";
import { listPanel, stackPanel } from "../shared/panels";

const panels = (stack, order) => [
  stackPanel(
    "stack",
    "Recursion stack (current path)",
    stack.map((id, depth) => ({ id: `s${depth}`, label: id, sub: `depth ${depth + 1}` })),
    { empty: "empty" },
  ),
  listPanel(
    "order",
    "Order of discovery (pre-order)",
    order.map((id, i) => ({ id: `o${i}`, label: id, tone: "done" })),
    { empty: "nothing visited yet" },
  ),
];

const LEGEND = [
  { role: "unvisited", label: "Unvisited", color: null },
  { role: "queued", label: "On the recursion stack", color: "compare", dashed: true },
  { role: "current", label: "Current", color: "active" },
  { role: "visited", label: "Finished", color: "done" },
];

export const dfs = {
  id: "dfs",
  slug: "depth-first-search",
  name: "Depth-First Search",
  category: "graphs",
  technique: "graph-traversal",
  difficulty: "intermediate",
  keywords: ["dfs", "depth first", "graph", "traversal", "recursion", "stack", "backtracking", "discovery finish times"],
  shortDescription:
    "Explores a graph by going as deep as possible along each path before backing up, using the recursion stack.",
  problem:
    "Starting from one node, visit every reachable node by always moving on to an unvisited neighbour, and returning only when a node has nothing new to explore.",
  whenToUse:
    "Cycle detection, topological sorting, connected components, maze solving and any exhaustive search with backtracking. It uses memory proportional to the depth of the path, not the width of the graph.",
  complexity: {
    time: { best: "O(V + E)", average: "O(V + E)", worst: "O(V + E)" },
    space: "O(V)",
  },
  visualization: { type: "graph", config: { strips: false, legend: LEGEND } },
  inputEditor: "graph",
  pseudocode: [
    { id: "proc", text: "procedure DFS(u)", indent: 0 },
    { id: "enter", text: "mark u as discovered; time ← time + 1", indent: 1 },
    { id: "for", text: "for each neighbour v of u", indent: 1 },
    { id: "examine", text: "if v is not discovered", indent: 2 },
    { id: "recurse", text: "DFS(v)", indent: 3 },
    { id: "finish", text: "mark u as finished; time ← time + 1", indent: 1 },
  ],
  metrics: [
    { key: "visited", label: "Nodes discovered", description: "Nodes entered by the search." },
    { key: "edgesExamined", label: "Edges examined", description: "Neighbour checks from a node being explored." },
    { key: "maxDepth", label: "Max stack depth", description: "Deepest the recursion has gone." },
    { key: "backEdges", label: "Back edges", description: "Edges to a node still on the stack (a cycle)." },
  ],
  input: {
    defaultValue: GRAPH_PRESETS[0].value,
    limits: { maxNodes: LIMITS.maxNodes, maxEdges: LIMITS.maxEdges },
    validate: (raw) => validateGraphInput(raw),
  },
  describeInput: ({ nodes, edges, start }) =>
    `Depth-first search over a graph with ${nodes.length} nodes and ${edges.length} edges, starting at ${start}. Each node shows discovery/finish times once known.`,
  createInitialState: ({ nodes, edges, directed, start, positions }) => ({
    graph: { nodes, edges, directed, start, positions: positions ?? null },
    status: statusMap(nodes),
    labels: {},
    treeEdges: [],
    panels: panels([], []),
  }),

  run({ nodes, edges, directed, start }, tracer) {
    const adjacency = adjacencyOf({ nodes, edges, directed });
    const status = statusMap(nodes);
    const labels = {};
    const treeEdges = [];
    const stack = [];
    const order = [];
    const discovered = {};
    let time = 0;
    let maxDepth = 0;
    const snapshot = () => ({
      status: { ...status },
      labels: { ...labels },
      treeEdges: treeEdges.map((e) => [...e]),
      panels: panels(stack, order),
    });

    const visit = (u, parent) => {
      time += 1;
      discovered[u] = time;
      status[u] = "queued"; // on the recursion stack
      labels[u] = `${time}/…`;
      stack.push(u);
      order.push(u);
      maxDepth = Math.max(maxDepth, stack.length);
      tracer.count("visited");
      tracer.setMetric("maxDepth", maxDepth);
      tracer.emit({
        type: "enter",
        line: "enter",
        explanation: `Enter ${u} at time ${time} and push it on the recursion stack (depth ${stack.length}).`,
        patch: snapshot(),
        focus: { current: u },
        variables: { u, time, depth: stack.length },
      });

      for (const { to: v } of adjacency.get(u)) {
        tracer.count("edgesExamined");
        const state = status[v];
        const isParent = !directed && v === parent;
        let explanation;
        if (state === "unvisited") explanation = `Examine ${u} → ${v}: ${v} has not been discovered, so go deeper into it.`;
        else if (isParent) explanation = `Examine ${u} → ${v}: that is the edge we arrived by, so ignore it.`;
        else if (state === "queued") {
          explanation = `Examine ${u} → ${v}: ${v} is still on the recursion stack, so this edge leads back to an ancestor: a cycle.`;
          tracer.count("backEdges");
        } else explanation = `Examine ${u} → ${v}: ${v} is already finished, so there is nothing new to explore.`;
        tracer.emit({
          type: "examine-edge",
          line: "examine",
          explanation,
          focus: { current: u, examining: [u, v] },
          variables: { u, v, state },
        });
        if (state === "unvisited") {
          treeEdges.push([u, v]);
          visit(v, u);
          tracer.emit({
            type: "back",
            line: "for",
            explanation: `Back at ${u}: ${v}'s whole subtree is finished. Continue with the next neighbour of ${u}.`,
            patch: snapshot(),
            focus: { current: u },
            variables: { u },
          });
        }
      }

      time += 1;
      status[u] = "visited";
      labels[u] = `${discovered[u]}/${time}`;
      stack.pop();
      tracer.emit({
        type: "finish",
        line: "finish",
        explanation: `${u} has no unexplored neighbours left. Finish it at time ${time} (discovered at ${discovered[u]}) and pop it from the stack.`,
        patch: snapshot(),
        focus: { current: u },
        variables: { u, discovered: discovered[u], finished: time },
      });
    };

    visit(start, null);
    const unreachable = nodes.filter((id) => status[id] === "unvisited");
    tracer.emit({
      type: "complete",
      line: "finish",
      explanation:
        unreachable.length === 0
          ? `Done: DFS reached every node. Discovery order: ${order.join(" → ")}.`
          : `Done: discovery order ${order.join(" → ")}. ${unreachable.join(", ")} cannot be reached from ${start}.`,
      patch: snapshot(),
    });
    return { order, discovered, unreachable };
  },
};
