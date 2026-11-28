import { buildBst, treeView } from "../shared/tree";
import { TREE_EXAMPLES, TREE_LIMITS, treeValuesField, validateValues } from "../shared/tree-input";
import { listPanel, stackPanel } from "../shared/panels";

const ORDERS = [
  { id: "inorder", label: "In-order (left, node, right)" },
  { id: "preorder", label: "Pre-order (node, left, right)" },
  { id: "postorder", label: "Post-order (left, right, node)" },
];

const panels = (tree, stack, output) => [
  stackPanel(
    "stack",
    "Call stack (recursion)",
    stack.map((id, depth) => ({ id: `c${depth}`, label: `traverse(${tree.nodes[id].value})` })),
    { empty: "empty" },
  ),
  listPanel(
    "output",
    "Output so far",
    output.map((id, i) => ({ id: `o${i}`, label: String(tree.nodes[id].value), tone: "done" })),
    { empty: "nothing yet" },
  ),
];

/** The traversal order of the tree's values, computed directly (used by tests). */
export function traversalValues(tree, order) {
  const out = [];
  const walk = (id) => {
    if (id === null) return;
    const node = tree.nodes[id];
    if (order === "preorder") out.push(node.value);
    walk(node.left);
    if (order === "inorder") out.push(node.value);
    walk(node.right);
    if (order === "postorder") out.push(node.value);
  };
  walk(tree.root);
  return out;
}

export const treeTraversals = {
  id: "tree-traversals",
  slug: "tree-traversals",
  name: "Tree Traversals (DFS)",
  category: "trees",
  technique: "tree-traversal",
  difficulty: "beginner",
  keywords: ["inorder", "preorder", "postorder", "dfs", "depth first", "recursion", "traversal", "tree"],
  shortDescription:
    "Visits every node of a binary tree depth-first in pre-order, in-order or post-order, with the recursion stack on display.",
  problem:
    "Visit every node of a binary tree exactly once by recursing into the left and right subtrees, and choose when to visit the node itself: before (pre-order), between (in-order) or after (post-order) its children.",
  whenToUse:
    "In-order on a binary search tree yields the values in sorted order. Pre-order copies or serialises a tree (parents before children). Post-order deletes a tree or evaluates expression trees (children before parents).",
  complexity: {
    time: { best: "O(n)", average: "O(n)", worst: "O(n)" },
    space: "O(h) for the recursion stack (h = height)",
  },
  visualization: { type: "tree", config: { mode: "tree" } },
  inputEditor: "fields",
  pseudocode: [
    { id: "proc", text: "procedure traverse(node)", indent: 0 },
    { id: "base", text: "if node is empty: return", indent: 1 },
    { id: "pre", text: "pre-order: visit(node)", indent: 1 },
    { id: "left", text: "traverse(node.left)", indent: 1 },
    { id: "in", text: "in-order: visit(node)", indent: 1 },
    { id: "right", text: "traverse(node.right)", indent: 1 },
    { id: "post", text: "post-order: visit(node)", indent: 1 },
  ],
  metrics: [
    { key: "visited", label: "Nodes visited", description: "Nodes added to the output." },
    { key: "stackDepth", label: "Max stack depth", description: "Deepest recursion reached so far." },
  ],
  input: {
    defaultValue: { values: [50, 30, 70, 20, 40, 60, 80], order: "inorder" },
    limits: TREE_LIMITS,
    fields: [
      treeValuesField({ label: "Values in the tree (inserted in this order)" }),
      { key: "order", kind: "select", label: "Traversal order", options: ORDERS },
    ],
    examples: [
      ...ORDERS.map((o) => ({ label: o.label.split(" ")[0], build: () => ({ values: [50, 30, 70, 20, 40, 60, 80], order: o.id }) })),
      { label: "Random tree", build: () => ({ ...TREE_EXAMPLES[0].build(), order: "inorder" }) },
    ],
    validate(raw) {
      const errors = validateValues(raw?.values);
      if (!ORDERS.some((o) => o.id === raw?.order)) errors.push("Choose a traversal order.");
      return errors.length
        ? { ok: false, errors }
        : { ok: true, value: { values: [...raw.values], order: raw.order } };
    },
  },
  describeInput: ({ values, order }) =>
    `${ORDERS.find((o) => o.id === order).label} traversal of the binary search tree built from ${values.join(", ")}.`,
  createInitialState: ({ values }) => {
    const tree = buildBst(values);
    return { tree: treeView(tree), visited: [], panels: panels(tree, [], []) };
  },

  run({ values, order }, tracer) {
    const tree = buildBst(values);
    const stack = [];
    const output = [];
    const lineFor = { preorder: "pre", inorder: "in", postorder: "post" }[order];
    let maxDepth = 0;

    const visit = (id) => {
      output.push(id);
      tracer.count("visited");
      const value = tree.nodes[id].value;
      tracer.emit({
        type: "visit",
        line: lineFor,
        explanation: `Visit ${value} (${order === "preorder" ? "before its children" : order === "inorder" ? "after its left subtree, before its right" : "after both children"}): append it to the output.`,
        patch: { visited: [...output], panels: panels(tree, stack, output) },
        focus: { current: id },
        variables: { node: value, output: `[${output.map((o) => tree.nodes[o].value).join(", ")}]` },
      });
    };

    const traverse = (id) => {
      const node = tree.nodes[id];
      stack.push(id);
      maxDepth = Math.max(maxDepth, stack.length);
      tracer.setMetric("stackDepth", maxDepth);
      tracer.emit({
        type: "enter",
        line: "proc",
        explanation: `Call traverse(${node.value}). It is pushed onto the call stack (depth ${stack.length}).`,
        patch: { panels: panels(tree, stack, output) },
        focus: { current: id },
        variables: { node: node.value, depth: stack.length },
      });
      if (order === "preorder") visit(id);
      if (node.left !== null) {
        tracer.emit({
          type: "go-left",
          line: "left",
          explanation: `Recurse into the left subtree of ${node.value}.`,
          focus: { current: id, path: [id, node.left] },
        });
        traverse(node.left);
      }
      if (order === "inorder") visit(id);
      if (node.right !== null) {
        tracer.emit({
          type: "go-right",
          line: "right",
          explanation: `Recurse into the right subtree of ${node.value}.`,
          focus: { current: id, path: [id, node.right] },
        });
        traverse(node.right);
      }
      if (order === "postorder") visit(id);
      stack.pop();
      tracer.emit({
        type: "return",
        line: "base",
        explanation: `traverse(${node.value}) is finished and returns to its caller.`,
        patch: { panels: panels(tree, stack, output) },
        focus: { current: stack.length > 0 ? stack[stack.length - 1] : undefined },
        variables: { returned: node.value, depth: stack.length },
      });
    };

    traverse(tree.root);
    tracer.emit({
      type: "complete",
      line: "base",
      explanation: `Done: the ${order} order is ${output.map((id) => tree.nodes[id].value).join(", ")}.${order === "inorder" ? " In-order on a search tree is always sorted." : ""}`,
      patch: { visited: [...output] },
    });
    return output.map((id) => tree.nodes[id].value);
  },
};

