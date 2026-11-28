import { buildBst, treeView } from "../shared/tree";
import { TREE_EXAMPLES, TREE_LIMITS, treeValuesField, validateValues } from "../shared/tree-input";
import { listPanel, panelFocus, queuePanel } from "../shared/panels";

const panels = (tree, queue, output) => [
  queuePanel(
    "queue",
    "Queue of nodes waiting to be visited",
    queue.map(({ id }) => ({ id: `q${id}`, label: String(tree.nodes[id].value) })),
    { empty: "empty" },
  ),
  listPanel(
    "output",
    "Output by level",
    output.map(({ id, level }, i) => ({ id: `o${i}`, label: String(tree.nodes[id].value), sub: `L${level}`, tone: "done" })),
    { empty: "nothing yet", wide: true },
  ),
];

/** Values grouped by level (used by tests). */
export function levelsOf(tree) {
  const levels = [];
  let queue = tree.root === null ? [] : [tree.root];
  while (queue.length > 0) {
    levels.push(queue.map((id) => tree.nodes[id].value));
    queue = queue.flatMap((id) => [tree.nodes[id].left, tree.nodes[id].right].filter((c) => c !== null));
  }
  return levels;
}

export const levelOrder = {
  id: "level-order",
  slug: "level-order-traversal",
  name: "Level-Order Traversal (BFS)",
  category: "trees",
  technique: "tree-traversal",
  difficulty: "beginner",
  keywords: ["level order", "bfs", "breadth first", "queue", "tree", "traversal", "levels"],
  shortDescription:
    "Visits a binary tree one level at a time from the root downward, using a queue.",
  problem:
    "Return the values of a binary tree level by level, left to right.",
  whenToUse:
    "Shortest-path style questions on trees, “right side view”, level averages, and anywhere nearer nodes should be handled first. It is the tree version of breadth-first search.",
  complexity: {
    time: { best: "O(n)", average: "O(n)", worst: "O(n)" },
    space: "O(w) for the queue (w = widest level)",
  },
  visualization: { type: "tree", config: { mode: "tree" } },
  inputEditor: "fields",
  pseudocode: [
    { id: "proc", text: "procedure levelOrder(root)", indent: 0 },
    { id: "init", text: "queue ← [root]", indent: 1 },
    { id: "while", text: "while the queue is not empty", indent: 1 },
    { id: "dequeue", text: "node ← dequeue()", indent: 2 },
    { id: "visit", text: "visit(node)", indent: 2 },
    { id: "enqueue", text: "enqueue node.left and node.right if they exist", indent: 2 },
  ],
  metrics: [
    { key: "visited", label: "Nodes visited", description: "Nodes taken from the queue and added to the output." },
    { key: "maxQueue", label: "Max queue size", description: "Largest number of nodes waiting at once." },
  ],
  input: {
    defaultValue: { values: [50, 30, 70, 20, 40, 60, 80, 35, 65] },
    limits: TREE_LIMITS,
    fields: [treeValuesField({ label: "Values in the tree (inserted in this order)" })],
    examples: TREE_EXAMPLES,
    validate(raw) {
      const errors = validateValues(raw?.values);
      return errors.length ? { ok: false, errors } : { ok: true, value: { values: [...raw.values] } };
    },
  },
  describeInput: ({ values }) =>
    `Level-order traversal of the binary search tree built from ${values.join(", ")}. A queue holds the nodes waiting to be visited.`,
  createInitialState: ({ values }) => {
    const tree = buildBst(values);
    return { tree: treeView(tree), visited: [], panels: panels(tree, [], []) };
  },

  run({ values }, tracer) {
    const tree = buildBst(values);
    const queue = [{ id: tree.root, level: 0 }];
    const output = [];
    let maxQueue = 1;
    tracer.setMetric("maxQueue", 1);

    tracer.emit({
      type: "init",
      line: "init",
      explanation: `Put the root (${tree.nodes[tree.root].value}) in the queue.`,
      patch: { panels: panels(tree, queue, output) },
      focus: { current: tree.root, panel: panelFocus("queue", [`q${tree.root}`], "move") },
    });

    while (queue.length > 0) {
      const { id, level } = queue.shift();
      const node = tree.nodes[id];
      tracer.emit({
        type: "dequeue",
        line: "dequeue",
        explanation: `Take ${node.value} from the front of the queue (level ${level}).`,
        patch: { panels: panels(tree, queue, output) },
        focus: { current: id },
        variables: { node: node.value, level },
      });

      output.push({ id, level });
      tracer.count("visited");
      tracer.emit({
        type: "visit",
        line: "visit",
        explanation: `Visit ${node.value}: it is number ${output.length} in the output.`,
        patch: { visited: output.map((o) => o.id), panels: panels(tree, queue, output) },
        focus: { current: id, panel: panelFocus("output", [`o${output.length - 1}`], "done") },
      });

      const children = [node.left, node.right].filter((c) => c !== null);
      if (children.length === 0) {
        tracer.emit({
          type: "leaf",
          line: "enqueue",
          explanation: `${node.value} is a leaf: nothing to enqueue.`,
          focus: { current: id },
        });
      }
      for (const child of children) {
        queue.push({ id: child, level: level + 1 });
        maxQueue = Math.max(maxQueue, queue.length);
        tracer.setMetric("maxQueue", maxQueue);
        tracer.emit({
          type: "enqueue",
          line: "enqueue",
          explanation: `Enqueue the ${child === node.left ? "left" : "right"} child ${tree.nodes[child].value} at the back of the queue.`,
          patch: { panels: panels(tree, queue, output) },
          focus: { current: id, path: [id, child], panel: panelFocus("queue", [`q${child}`], "move") },
        });
      }
    }

    tracer.emit({
      type: "complete",
      line: "while",
      explanation: `Done: ${output.map((o) => tree.nodes[o.id].value).join(", ")}. Every node of one level was visited before any node of the next.`,
    });
    return levelsOf(tree);
  },
};
