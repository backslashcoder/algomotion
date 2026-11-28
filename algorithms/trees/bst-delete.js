import { buildBst, inorderValues, treeHeight, treeView } from "../shared/tree";
import { TREE_EXAMPLES, TREE_LIMITS, treeValuesField, validateValues } from "../shared/tree-input";
import { listPanel } from "../shared/panels";

const casePanel = (text) =>
  listPanel("case", "Deletion case", text ? [{ id: "case", label: text, tone: "active" }] : [], { empty: "not decided yet", wide: true });

export const bstDelete = {
  id: "bst-delete",
  slug: "bst-delete",
  name: "BST Delete",
  category: "trees",
  technique: "tree-traversal",
  difficulty: "intermediate",
  keywords: ["binary search tree", "bst", "delete", "remove", "successor", "tree"],
  shortDescription:
    "Removes a value from a binary search tree, handling leaves, nodes with one child and nodes with two children.",
  problem:
    "Delete a value from a binary search tree while keeping the search-tree ordering intact.",
  whenToUse:
    "Any dynamic ordered set. The hard part is the node with two children: replace it with its in-order successor (the smallest value in its right subtree), which keeps every left value smaller and every right value larger.",
  complexity: {
    time: { best: "O(1)", average: "O(log n)", worst: "O(n)" },
    space: "O(1)",
  },
  visualization: {
    type: "tree",
    config: {
      mode: "tree",
      legend: [
        { role: "active", label: "Current", color: "active" },
        { role: "move", label: "Being removed / moved", color: "move" },
        { role: "compare", label: "Searching", color: "compare", dashed: true },
      ],
    },
  },
  inputEditor: "fields",
  pseudocode: [
    { id: "proc", text: "procedure delete(root, x)", indent: 0 },
    { id: "find", text: "find the node holding x (like a search)", indent: 1 },
    { id: "leaf", text: "no children: remove the node", indent: 1 },
    { id: "one", text: "one child: replace the node by its child", indent: 1 },
    { id: "two", text: "two children: s ← smallest node in the right subtree", indent: 1 },
    { id: "replace", text: "put s in the node's place, reattach its children", indent: 2 },
    { id: "none", text: "x is not in the tree: nothing to do", indent: 1 },
  ],
  metrics: [
    { key: "comparisons", label: "Comparisons", description: "Times the target was compared with a node while searching." },
    { key: "relinks", label: "Pointer updates", description: "Child pointers changed while removing the node." },
  ],
  input: {
    defaultValue: { values: [50, 30, 70, 20, 40, 60, 80, 35, 65], target: 50 },
    limits: TREE_LIMITS,
    fields: [
      treeValuesField({ label: "Values in the tree (inserted in this order)" }),
      { key: "target", kind: "int", label: "Value to delete", placeholder: "50", help: "Any whole number." },
    ],
    examples: [
      { label: "Leaf", build: () => ({ values: [50, 30, 70, 20, 40, 60, 80], target: 20 }) },
      { label: "One child", build: () => ({ values: [50, 30, 70, 20, 60, 80, 65], target: 60 }) },
      { label: "Two children", build: () => ({ values: [50, 30, 70, 20, 40, 60, 80, 35], target: 30 }) },
      {
        label: "Random",
        build() {
          const values = TREE_EXAMPLES[0].build().values;
          return { values, target: values[Math.floor(values.length / 2)] };
        },
      },
    ],
    validate(raw) {
      const errors = validateValues(raw?.values);
      if (!Number.isInteger(raw?.target)) errors.push("The value to delete must be a whole number.");
      return errors.length
        ? { ok: false, errors }
        : { ok: true, value: { values: [...raw.values], target: raw.target } };
    },
  },
  describeInput: ({ values, target }) =>
    `Delete ${target} from the binary search tree built from ${values.join(", ")}. First find it, then remove it without breaking the ordering.`,
  createInitialState: ({ values }) => ({ tree: treeView(buildBst(values)), visited: [], panels: [casePanel(null)] }),

  run({ values, target }, tracer) {
    const tree = buildBst(values);
    const path = [];
    let parent = null;
    let side = null;
    let current = tree.root;

    // 1. find the node
    while (current !== null && tree.nodes[current].value !== target) {
      const node = tree.nodes[current];
      path.push(current);
      tracer.count("comparisons");
      const dir = target < node.value ? "left" : "right";
      tracer.emit({
        type: "compare",
        line: "find",
        explanation: `${target} ${target < node.value ? "<" : ">"} ${node.value}: look in the ${dir} subtree.`,
        focus: { comparing: [current], path: [...path] },
        variables: { target, node: node.value, direction: dir },
      });
      parent = node;
      side = dir;
      current = node[dir];
    }

    if (current === null) {
      tracer.emit({
        type: "not-found",
        line: "none",
        explanation: `We reached an empty spot without finding ${target}, so it is not in the tree and nothing is deleted.`,
        focus: { path },
      });
      tracer.emit({ type: "complete", line: "none", explanation: `Done: ${target} was not in the tree, so it is unchanged.` });
      return { deleted: false, inorder: inorderValues(tree) };
    }

    const id = current;
    const node = tree.nodes[id];
    path.push(id);
    tracer.count("comparisons");
    const replaceChild = (newId) => {
      if (parent === null) tree.root = newId;
      else parent[side] = newId;
      tracer.count("relinks");
    };

    tracer.emit({
      type: "found",
      line: "find",
      explanation: `Found ${target}. Now decide how to remove it: it has ${node.left && node.right ? "two children" : node.left || node.right ? "one child" : "no children"}.`,
      focus: { removing: id, path: [...path] },
      variables: { target },
    });

    if (!node.left && !node.right) {
      tracer.emit({
        type: "case-leaf",
        line: "leaf",
        explanation: `${target} is a leaf, so it can simply be removed.`,
        patch: { panels: [casePanel("Leaf: remove it")] },
        focus: { removing: id },
      });
      replaceChild(null);
      delete tree.nodes[id];
      tracer.emit({
        type: "remove",
        line: "leaf",
        explanation: `Removed ${target}. The parent's ${side ?? "root"} pointer is now empty.`,
        patch: { tree: treeView(tree) },
        focus: {},
      });
    } else if (!node.left || !node.right) {
      const child = node.left ?? node.right;
      tracer.emit({
        type: "case-one-child",
        line: "one",
        explanation: `${target} has one child (${tree.nodes[child].value}), so that child (with its whole subtree) takes its place.`,
        patch: { panels: [casePanel("One child: promote the child")] },
        focus: { removing: id, current: child },
      });
      replaceChild(child);
      delete tree.nodes[id];
      tracer.emit({
        type: "splice",
        line: "one",
        explanation: `The parent now points straight at ${tree.nodes[child].value}, and ${target} is gone.`,
        patch: { tree: treeView(tree) },
        focus: { current: child },
      });
    } else {
      tracer.emit({
        type: "case-two-children",
        line: "two",
        explanation: `${target} has two children, so it cannot just be removed. Replace it with its in-order successor: the smallest value in its right subtree, which is larger than everything on the left and no larger than anything on the right.`,
        patch: { panels: [casePanel("Two children: use the in-order successor")] },
        focus: { removing: id },
      });
      let succParent = id;
      let succ = node.right;
      const walk = [];
      tracer.emit({
        type: "successor-start",
        line: "two",
        explanation: `Go to the right child (${tree.nodes[succ].value}), then keep going left as far as possible.`,
        focus: { removing: id, current: succ },
      });
      while (tree.nodes[succ].left !== null) {
        succParent = succ;
        succ = tree.nodes[succ].left;
        walk.push(succ);
        tracer.emit({
          type: "successor-walk",
          line: "two",
          explanation: `Go left to ${tree.nodes[succ].value}.`,
          focus: { removing: id, current: succ },
        });
      }
      tracer.emit({
        type: "successor-found",
        line: "two",
        explanation: `${tree.nodes[succ].value} has no left child, so it is the successor (the smallest value to the right of ${target}).`,
        focus: { removing: id, found: succ },
      });
      if (succParent !== id) {
        tree.nodes[succParent].left = tree.nodes[succ].right;
        tree.nodes[succ].right = node.right;
        tracer.count("relinks", 2);
      }
      tree.nodes[succ].left = node.left;
      tracer.count("relinks");
      replaceChild(succ);
      delete tree.nodes[id];
      tracer.emit({
        type: "replace",
        line: "replace",
        explanation: `Move ${tree.nodes[succ].value} into the place of ${target}, keeping ${target}'s left subtree${succParent !== id ? " and handing its own right child to its old parent" : ""}.`,
        patch: { tree: treeView(tree) },
        focus: { found: succ },
        variables: { successor: tree.nodes[succ].value },
      });
    }

    tracer.emit({
      type: "complete",
      line: "replace",
      explanation: `Done: ${target} was deleted. The tree has ${Object.keys(tree.nodes).length} node${Object.keys(tree.nodes).length === 1 ? "" : "s"} and height ${treeHeight(tree)}; read in order it is ${inorderValues(tree).join(", ") || "empty"} (still sorted).`,
      patch: { panels: [casePanel(null)] },
    });
    return { deleted: true, inorder: inorderValues(tree), height: treeHeight(tree) };
  },
};
