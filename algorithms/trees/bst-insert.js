import { listPanel, panelFocus, rowPanel } from "../shared/panels";
import { emptyTree, inorderValues, insertValue, treeHeight, treeView } from "../shared/tree";
import { TREE_EXAMPLES, TREE_LIMITS, treeValuesField, validateValues } from "../shared/tree-input";

const LIMITS = TREE_LIMITS;

const panels = (remaining, tree) => [
  rowPanel(
    "pending",
    "Values still to insert",
    remaining.map((v, i) => ({ id: `p${i}`, label: String(v) })),
    { empty: "all inserted" },
  ),
  listPanel(
    "sorted",
    "In-order reading of the tree (always sorted)",
    inorderValues(tree).map((v) => ({ id: `s${v}`, label: String(v), tone: "done" })),
    { empty: "empty tree" },
  ),
];

export const bstInsert = {
  id: "bst-insert",
  slug: "bst-insert",
  name: "BST Insert",
  category: "trees",
  technique: "tree-traversal",
  difficulty: "beginner",
  keywords: ["binary search tree", "bst", "insert", "tree", "ordered", "left right"],
  shortDescription:
    "Builds a binary search tree by inserting values one at a time, walking left or right at each node.",
  problem:
    "Insert a sequence of values into a binary search tree: every value smaller than a node goes into its left subtree, every larger value into its right subtree.",
  whenToUse:
    "Ordered data that changes: dictionaries, sets, range queries. Inserts and lookups are O(log n) when the tree is balanced, but a sorted input degrades it to a linked list (O(n)), which is why self-balancing trees exist.",
  complexity: {
    time: { best: "O(log n)", average: "O(log n)", worst: "O(n)" },
    space: "O(n)",
  },
  visualization: {
    type: "tree",
    config: { mode: "tree", emptyText: "The tree is empty: the first value becomes the root" },
  },
  inputEditor: "fields",
  pseudocode: [
    { id: "proc", text: "procedure insert(root, x)", indent: 0 },
    { id: "empty", text: "if the tree is empty: x becomes the root", indent: 1 },
    { id: "start", text: "node ← root", indent: 1 },
    { id: "compare", text: "compare x with node.value", indent: 1 },
    { id: "left", text: "if x < node.value: go left", indent: 2 },
    { id: "right", text: "else if x > node.value: go right", indent: 2 },
    { id: "attach", text: "when the child is empty: attach a new node there", indent: 2 },
    { id: "dup", text: "if x = node.value: ignore the duplicate", indent: 2 },
  ],
  metrics: [
    { key: "comparisons", label: "Comparisons", description: "Times a value was compared with a node." },
    { key: "inserted", label: "Nodes inserted", description: "New nodes added to the tree." },
    { key: "height", label: "Tree height", description: "Number of levels in the tree right now." },
  ],
  input: {
    defaultValue: { values: [50, 30, 70, 20, 40, 60, 80, 35] },
    limits: LIMITS,
    fields: [treeValuesField()],
    examples: TREE_EXAMPLES,
    validate(raw) {
      const errors = validateValues(raw?.values);
      return errors.length ? { ok: false, errors } : { ok: true, value: { values: [...raw.values] } };
    },
  },
  describeInput: ({ values }) =>
    `Insert ${values.length} value${values.length === 1 ? "" : "s"} (${values.join(", ")}) into an empty binary search tree, one after another.`,
  createInitialState: ({ values }) => ({
    tree: treeView(emptyTree()),
    visited: [],
    panels: panels(values, emptyTree()),
  }),

  run({ values }, tracer) {
    const tree = emptyTree();

    values.forEach((value, index) => {
      const remaining = values.slice(index + 1);
      tracer.emit({
        type: "next-value",
        line: tree.root === null ? "empty" : "start",
        explanation:
          tree.root === null
            ? `Insert ${value}: the tree is empty, so it will become the root.`
            : `Insert ${value}: start at the root and walk down, comparing at every node.`,
        patch: { panels: panels(values.slice(index), tree) },
        focus: { panel: panelFocus("pending", ["p0"], "active") },
        variables: { value, "values left": values.length - index },
      });

      // walk down, narrating each comparison
      const path = [];
      let current = tree.root;
      let duplicate = false;
      while (current !== null) {
        const node = tree.nodes[current];
        path.push(current);
        tracer.count("comparisons");
        if (value === node.value) {
          duplicate = true;
          tracer.emit({
            type: "duplicate",
            line: "dup",
            explanation: `${value} equals ${node.value}: it is already in the tree, so it is ignored.`,
            focus: { current, path: [...path] },
            variables: { value, node: node.value },
          });
          break;
        }
        const side = value < node.value ? "left" : "right";
        const next = node[side];
        tracer.emit({
          type: "compare",
          line: side,
          explanation:
            next === null
              ? `${value} ${side === "left" ? "<" : ">"} ${node.value}, so it belongs in the ${side} subtree, and the ${side} child of ${node.value} is empty. This is the insertion point.`
              : `${value} ${side === "left" ? "<" : ">"} ${node.value}: go ${side}.`,
          focus: { current, path: [...path] },
          variables: { value, node: node.value, direction: side },
        });
        current = next;
      }
      if (duplicate) return;

      const { id } = insertValue(tree, value);
      tracer.count("inserted");
      tracer.setMetric("height", treeHeight(tree));
      tracer.emit({
        type: "insert",
        line: path.length === 0 ? "empty" : "attach",
        explanation:
          path.length === 0
            ? `${value} becomes the root.`
            : `Attach ${value} as a new leaf. The tree now has ${Object.keys(tree.nodes).length} node${Object.keys(tree.nodes).length === 1 ? "" : "s"} and ${treeHeight(tree)} level${treeHeight(tree) === 1 ? "" : "s"}.`,
        patch: { tree: treeView(tree), panels: panels(remaining, tree) },
        focus: { inserted: id, path },
        variables: { value, height: treeHeight(tree) },
      });
    });

    tracer.emit({
      type: "complete",
      line: "attach",
      explanation: `Done: ${Object.keys(tree.nodes).length} node${Object.keys(tree.nodes).length === 1 ? "" : "s"}, height ${treeHeight(tree)}. Reading the tree in order gives ${inorderValues(tree).join(", ")}, which is sorted.`,
      patch: { panels: panels([], tree) },
    });
    return { sorted: inorderValues(tree), height: treeHeight(tree) };
  },
};
