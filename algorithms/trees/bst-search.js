import { buildBst, treeHeight, treeView } from "../shared/tree";
import { TREE_EXAMPLES, TREE_LIMITS, treeValuesField, validateValues } from "../shared/tree-input";

export const bstSearch = {
  id: "bst-search",
  slug: "bst-search",
  name: "BST Search",
  category: "trees",
  technique: "tree-traversal",
  difficulty: "beginner",
  keywords: ["binary search tree", "bst", "search", "lookup", "find", "tree"],
  shortDescription:
    "Looks a value up in a binary search tree by going left or right at each node, discarding a whole subtree every step.",
  problem:
    "Given a binary search tree and a target value, decide whether the value is in the tree.",
  whenToUse:
    "Ordered lookups. Each comparison throws away one entire subtree, so a balanced tree needs only O(log n) comparisons, like binary search, but the structure can also grow and shrink cheaply.",
  complexity: {
    time: { best: "O(1)", average: "O(log n)", worst: "O(n)" },
    space: "O(1)",
  },
  visualization: { type: "tree", config: { mode: "tree" } },
  inputEditor: "fields",
  pseudocode: [
    { id: "proc", text: "procedure search(root, x)", indent: 0 },
    { id: "start", text: "node ← root", indent: 1 },
    { id: "while", text: "while node is not empty", indent: 1 },
    { id: "found", text: "if x = node.value: return node", indent: 2 },
    { id: "left", text: "else if x < node.value: node ← node.left", indent: 2 },
    { id: "right", text: "else: node ← node.right", indent: 2 },
    { id: "none", text: "return not found", indent: 1 },
  ],
  metrics: [
    { key: "comparisons", label: "Comparisons", description: "Times the target was compared with a node." },
    { key: "depth", label: "Nodes visited", description: "Nodes on the search path so far." },
  ],
  input: {
    defaultValue: { values: [50, 30, 70, 20, 40, 60, 80, 35], target: 35 },
    limits: TREE_LIMITS,
    fields: [
      treeValuesField({ label: "Values in the tree (inserted in this order)" }),
      { key: "target", kind: "int", label: "Value to find", placeholder: "35", help: "Any whole number." },
    ],
    examples: [
      ...TREE_EXAMPLES.map((e) => ({ ...e, build: () => ({ ...e.build(), target: 40 }) })),
      { label: "Value missing", build: () => ({ values: [50, 30, 70, 20, 40, 60, 80], target: 65 }) },
    ],
    validate(raw) {
      const errors = validateValues(raw?.values);
      if (!Number.isInteger(raw?.target)) errors.push("The value to find must be a whole number.");
      return errors.length
        ? { ok: false, errors }
        : { ok: true, value: { values: [...raw.values], target: raw.target } };
    },
  },
  describeInput: ({ values, target }) =>
    `Search for ${target} in the binary search tree built from ${values.join(", ")}. Start at the root.`,
  createInitialState: ({ values }) => ({ tree: treeView(buildBst(values)), visited: [] }),

  run({ values, target }, tracer) {
    const tree = buildBst(values);
    const path = [];
    let current = tree.root;

    while (current !== null) {
      const node = tree.nodes[current];
      path.push(current);
      tracer.count("comparisons");
      tracer.setMetric("depth", path.length);

      if (target === node.value) {
        tracer.emit({
          type: "found",
          line: "found",
          explanation: `${target} equals ${node.value}: found it after visiting ${path.length} node${path.length === 1 ? "" : "s"}.`,
          patch: { visited: [...path] },
          focus: { found: current, path: [...path] },
          variables: { target, node: node.value, depth: path.length },
        });
        tracer.emit({
          type: "complete",
          line: "found",
          explanation: `Search complete: ${target} is in the tree (depth ${path.length}).`,
          focus: { found: current },
        });
        return { found: true, depth: path.length };
      }

      const side = target < node.value ? "left" : "right";
      const next = node[side];
      tracer.emit({
        type: "compare",
        line: side,
        explanation: `${target} ${target < node.value ? "<" : ">"} ${node.value}, so ${target} can only be in the ${side} subtree.${next === null ? ` But the ${side} child of ${node.value} is empty.` : " The whole other subtree is discarded."}`,
        focus: { current, path: [...path] },
        variables: { target, node: node.value, direction: side },
      });
      current = next;
    }

    tracer.emit({
      type: "not-found",
      line: "none",
      explanation: `We fell off the tree after ${path.length} comparison${path.length === 1 ? "" : "s"}: ${target} is not in it.`,
      focus: { path: [...path] },
      variables: { target, height: treeHeight(tree) },
    });
    tracer.emit({
      type: "complete",
      line: "none",
      explanation: `Search complete: ${target} is not in the tree.`,
    });
    return { found: false, depth: path.length };
  },
};
