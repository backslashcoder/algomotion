/**
 * Binary search tree helpers shared by the tree algorithms.
 * A tree is plain data: { root: id | null, nodes: { [id]: { id, value, label, left, right } } }
 * Node ids are stable (`n0`, `n1`, … in insertion order) so renderers can animate nodes as they move.
 */

export const emptyTree = () => ({ root: null, nodes: {}, nextId: 0 });

export const cloneTree = (tree) => structuredClone(tree);

/** The part of the tree that goes into visualization state (no id counter). */
export const treeView = (tree) => ({ root: tree.root, nodes: structuredClone(tree.nodes) });

/**
 * Insert `value`. Returns `{ path, id, duplicate }`, where `path` lists the ids compared against
 * (root first) and `id` is the new node's id (null when the value was already present).
 */
export function insertValue(tree, value) {
  const path = [];
  let parent = null;
  let side = null;
  let current = tree.root;
  while (current !== null) {
    path.push(current);
    const node = tree.nodes[current];
    if (value === node.value) return { path, id: null, duplicate: true };
    parent = node;
    side = value < node.value ? "left" : "right";
    current = node[side];
  }
  const id = `n${tree.nextId}`;
  tree.nextId += 1;
  tree.nodes[id] = { id, value, label: String(value), left: null, right: null };
  if (parent === null) tree.root = id;
  else parent[side] = id;
  return { path, id, duplicate: false };
}

/** Build a BST by inserting `values` in order (duplicates are ignored). */
export function buildBst(values) {
  const tree = emptyTree();
  for (const value of values) insertValue(tree, value);
  return tree;
}

export function inorderIds(tree) {
  const out = [];
  const walk = (id) => {
    if (id === null) return;
    walk(tree.nodes[id].left);
    out.push(id);
    walk(tree.nodes[id].right);
  };
  walk(tree.root);
  return out;
}

export const inorderValues = (tree) => inorderIds(tree).map((id) => tree.nodes[id].value);

export function treeHeight(tree) {
  const height = (id) => (id === null ? 0 : 1 + Math.max(height(tree.nodes[id].left), height(tree.nodes[id].right)));
  return height(tree.root);
}

/** Validate the BST property and pointer integrity (used by tests). */
export function isValidBst(tree) {
  const seen = new Set();
  const check = (id, lo, hi) => {
    if (id === null) return true;
    if (seen.has(id)) return false; // cycle or shared node
    seen.add(id);
    const node = tree.nodes[id];
    if (!node) return false;
    if ((lo !== null && node.value <= lo) || (hi !== null && node.value >= hi)) return false;
    return check(node.left, lo, node.value) && check(node.right, node.value, hi);
  };
  return check(tree.root, null, null) && seen.size === Object.keys(tree.nodes).length;
}
