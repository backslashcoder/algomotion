/**
 * Tree layouts. Both return `{ positions: { [id]: { x, y } }, width, height }`.
 *
 *  - layoutBinaryTree: in-order x (adjacent in-order nodes are never at the same depth, so nodes
 *    never collide) and depth y. Works for any binary tree given as `{ root, nodes }`.
 *  - layoutHeap: complete-binary-tree positions from array indices.
 */

export const LEVEL_HEIGHT = 72;
const TOP = 36;
const SIDE = 40;

export function labelWidth(label, minimum = 40) {
  return Math.max(minimum, String(label).length * 7.6 + 18);
}

export function treeWidthFor(count) {
  return Math.min(900, Math.max(380, count * 54 + 2 * SIDE));
}

export function layoutBinaryTree(tree, { width } = {}) {
  const nodes = tree?.nodes ?? {};
  const order = [];
  const depths = {};
  // iterative in-order traversal, recording depth
  const stack = [];
  let current = tree?.root ?? null;
  let depth = 0;
  const depthStack = [];
  while (current !== null || stack.length > 0) {
    while (current !== null) {
      stack.push(current);
      depthStack.push(depth);
      current = nodes[current].left;
      depth += 1;
    }
    current = stack.pop();
    depth = depthStack.pop();
    order.push(current);
    depths[current] = depth;
    current = nodes[current].right;
    depth += 1;
  }

  const count = order.length;
  const totalWidth = width ?? treeWidthFor(count);
  const slot = count > 1 ? Math.min(68, (totalWidth - 2 * SIDE) / (count - 1)) : 0;
  const offset = (totalWidth - slot * (count - 1)) / 2;
  const positions = {};
  let maxDepth = 0;
  order.forEach((id, index) => {
    positions[id] = { x: offset + index * slot, y: TOP + depths[id] * LEVEL_HEIGHT };
    maxDepth = Math.max(maxDepth, depths[id]);
  });
  return { positions, order, width: totalWidth, height: TOP + maxDepth * LEVEL_HEIGHT + 56 };
}

/** Positions keyed by array index for a complete binary tree (heap). */
export function layoutHeapIndices(count, { width = 720 } = {}) {
  const positions = [];
  let maxLevel = 0;
  for (let i = 0; i < count; i += 1) {
    const level = Math.floor(Math.log2(i + 1));
    const position = i - (2 ** level - 1);
    positions.push({ x: ((position + 0.5) / 2 ** level) * (width - 2 * SIDE) + SIDE, y: TOP + level * LEVEL_HEIGHT });
    maxLevel = Math.max(maxLevel, level);
  }
  return { positions, width, height: TOP + maxLevel * LEVEL_HEIGHT + 56 };
}
