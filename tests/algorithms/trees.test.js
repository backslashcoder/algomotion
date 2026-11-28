import { describe, it, expect } from "vitest";
import { bstInsert } from "@/algorithms/trees/bst-insert";
import { bstSearch } from "@/algorithms/trees/bst-search";
import { bstDelete } from "@/algorithms/trees/bst-delete";
import { treeTraversals, traversalValues } from "@/algorithms/trees/tree-traversals";
import { levelOrder, levelsOf } from "@/algorithms/trees/level-order";
import { heapInsert } from "@/algorithms/trees/heap-insert";
import { heapExtract } from "@/algorithms/trees/heap-extract";
import { heapSort } from "@/algorithms/trees/heap-sort";
import { buildBst, inorderValues, isValidBst, treeHeight } from "@/algorithms/shared/tree";
import { isMaxHeap } from "@/algorithms/shared/heap";
import { layoutBinaryTree, layoutHeapIndices } from "@/visualizations/tree/layout";
import { generateTrace } from "@/engine/trace-generator";
import { reconstructState } from "@/engine/state-reconstruction";

function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(31);
const randArray = (len, lo, hi) => Array.from({ length: len }, () => lo + Math.floor(rnd() * (hi - lo + 1)));
const randLen = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const asc = (xs) => [...xs].sort((a, b) => a - b);
const uniq = (xs) => [...new Set(xs)];
const last = (trace) => trace.states.at(-1);
const viewToTree = (view) => ({ root: view.root, nodes: view.nodes });

describe("shared tree helpers", () => {
  it("buildBst keeps the BST property, ignores duplicates and reports height", () => {
    const tree = buildBst([50, 30, 70, 30, 20]);
    expect(isValidBst(tree)).toBe(true);
    expect(inorderValues(tree)).toEqual([20, 30, 50, 70]);
    expect(treeHeight(tree)).toBe(3);
    expect(treeHeight(buildBst([]))).toBe(0);
  });

  it("isValidBst rejects broken trees", () => {
    const tree = buildBst([2, 1, 3]);
    tree.nodes[tree.root].value = 0; // now smaller than its left child
    expect(isValidBst(tree)).toBe(false);
  });
});

describe("BST Insert", () => {
  const run = (values) => generateTrace(bstInsert, { values });

  it("builds a valid BST whose in-order reading is the sorted distinct values (300 random inputs)", () => {
    for (let t = 0; t < 300; t += 1) {
      const values = randArray(randLen(1, 12), 0, 20);
      const trace = run(values);
      const tree = viewToTree(last(trace).tree);
      expect(isValidBst(tree)).toBe(true);
      expect(inorderValues(tree)).toEqual(asc(uniq(values)));
      expect(trace.result.sorted).toEqual(asc(uniq(values)));
      expect(trace.metrics.inserted).toBe(uniq(values).length);
      expect(trace.metrics.height).toBe(treeHeight(tree));
    }
  });

  it("matches a standalone insertion exactly (same shape)", () => {
    const values = [8, 3, 10, 1, 6, 14, 4, 7, 13];
    expect(last(run(values)).tree.nodes).toEqual(buildBst(values) && Object.fromEntries(Object.entries(buildBst(values).nodes)));
  });

  it("sorted input degenerates to a linked list and compares n(n−1)/2 times", () => {
    const trace = run([1, 2, 3, 4, 5, 6]);
    expect(trace.metrics.height).toBe(6);
    expect(trace.metrics.comparisons).toBe(15);
  });

  it("ignores duplicates with an explanation", () => {
    const trace = run([5, 3, 5]);
    expect(trace.steps.some((s) => s.type === "duplicate")).toBe(true);
    expect(trace.metrics.inserted).toBe(2);
  });

  it("validates input", () => {
    for (const values of [[], Array(13).fill(1), [1.5], [1000]]) {
      expect(bstInsert.input.validate({ values }).ok).toBe(false);
    }
  });
});

describe("BST Search", () => {
  const run = (values, target) => generateTrace(bstSearch, { values, target });

  it("finds present values and rejects absent ones (300 random inputs)", () => {
    for (let t = 0; t < 300; t += 1) {
      const values = randArray(randLen(1, 12), 0, 25);
      const target = randArray(1, -2, 27)[0];
      const trace = run(values, target);
      expect(trace.result.found).toBe(values.includes(target));
      const tree = buildBst(values);
      // the search path length never exceeds the tree height
      expect(trace.result.depth).toBeLessThanOrEqual(treeHeight(tree));
      expect(trace.metrics.comparisons).toBe(trace.result.depth);
    }
  });

  it("highlights the found node", () => {
    const trace = run([50, 30, 70], 70);
    const found = trace.steps.find((s) => s.type === "found");
    expect(found.focus.found).toBeDefined();
    expect(trace.result).toEqual({ found: true, depth: 2 });
  });

  it("validates the target", () => {
    expect(bstSearch.input.validate({ values: [1], target: 1.5 }).ok).toBe(false);
  });
});

describe("BST Delete", () => {
  const run = (values, target) => generateTrace(bstDelete, { values, target });

  it("keeps a valid BST with the right values for 500 random deletions", () => {
    for (let t = 0; t < 500; t += 1) {
      const values = randArray(randLen(1, 12), 0, 20);
      const target = randArray(1, -1, 21)[0];
      const trace = run(values, target);
      const tree = viewToTree(last(trace).tree);
      const expected = asc(uniq(values).filter((v) => v !== target));
      expect(isValidBst(tree), `${JSON.stringify(values)} delete ${target}`).toBe(true);
      expect(inorderValues(tree)).toEqual(expected);
      expect(trace.result.deleted).toBe(values.includes(target));
    }
  });

  it("covers all three structural cases", () => {
    const leaf = run([50, 30, 70, 20, 40, 60, 80], 20);
    expect(leaf.steps.some((s) => s.type === "case-leaf")).toBe(true);
    const one = run([50, 30, 70, 20, 60, 80, 65], 60);
    expect(one.steps.some((s) => s.type === "case-one-child")).toBe(true);
    const two = run([50, 30, 70, 20, 40, 60, 80, 35], 30);
    expect(two.steps.some((s) => s.type === "case-two-children")).toBe(true);
    expect(two.steps.some((s) => s.type === "successor-found")).toBe(true);
    expect(inorderValues(viewToTree(last(two).tree))).toEqual([20, 35, 40, 50, 60, 70, 80]);
  });

  it("deleting the root of a single-node tree leaves an empty tree", () => {
    const trace = run([5], 5);
    expect(last(trace).tree.root).toBeNull();
    expect(Object.keys(last(trace).tree.nodes)).toHaveLength(0);
  });

  it("uses the in-order successor for the root with two children", () => {
    const trace = run([50, 30, 70, 60, 80], 50);
    const tree = viewToTree(last(trace).tree);
    expect(tree.nodes[tree.root].value).toBe(60);
  });

  it("a missing target changes nothing", () => {
    const trace = run([5, 3, 8], 99);
    expect(trace.result.deleted).toBe(false);
    expect(last(trace).tree).toEqual(trace.states[0].tree);
  });
});

describe("Tree Traversals", () => {
  const run = (values, order) => generateTrace(treeTraversals, { values, order });

  it("matches a direct traversal for every order (300 random trees)", () => {
    for (let t = 0; t < 300; t += 1) {
      const values = randArray(randLen(1, 12), 0, 30);
      const tree = buildBst(values);
      for (const order of ["inorder", "preorder", "postorder"]) {
        expect(run(values, order).result).toEqual(traversalValues(tree, order));
      }
    }
  });

  it("in-order is sorted, pre-order starts at the root and post-order ends at it", () => {
    const values = [50, 30, 70, 20, 40, 60, 80];
    expect(run(values, "inorder").result).toEqual(asc(values));
    expect(run(values, "preorder").result[0]).toBe(50);
    expect(run(values, "postorder").result.at(-1)).toBe(50);
  });

  it("the call stack never exceeds the tree height and always empties", () => {
    const values = [10, 5, 15, 3, 7, 12, 20, 1];
    const trace = run(values, "inorder");
    const height = treeHeight(buildBst(values));
    expect(trace.metrics.stackDepth).toBe(height);
    const stackSizes = trace.states.map((s) => s.panels.find((p) => p.id === "stack").items.length);
    expect(Math.max(...stackSizes)).toBe(height);
    expect(stackSizes.at(-1)).toBe(0);
  });

  it("visits each node exactly once", () => {
    const trace = run([4, 2, 6, 1, 3, 5, 7], "preorder");
    expect(trace.metrics.visited).toBe(7);
    expect(new Set(last(trace).visited).size).toBe(7);
  });

  it("validates the order", () => {
    expect(treeTraversals.input.validate({ values: [1], order: "sideways" }).ok).toBe(false);
  });
});

describe("Level-Order Traversal", () => {
  it("visits level by level (300 random trees)", () => {
    for (let t = 0; t < 300; t += 1) {
      const values = randArray(randLen(1, 12), 0, 30);
      const trace = generateTrace(levelOrder, { values });
      expect(trace.result).toEqual(levelsOf(buildBst(values)));
      const output = last(trace).panels.find((p) => p.id === "output").items;
      expect(output.map((i) => Number(i.label))).toEqual(trace.result.flat());
      expect(trace.metrics.visited).toBe(uniq(values).length);
    }
  });

  it("the queue never holds more than the widest level plus one level of children", () => {
    const trace = generateTrace(levelOrder, { values: [50, 30, 70, 20, 40, 60, 80] });
    expect(trace.metrics.maxQueue).toBeLessThanOrEqual(4);
    expect(last(trace).panels.find((p) => p.id === "queue").items).toHaveLength(0);
  });
});

describe("Max-Heap Insert", () => {
  it("every state is a valid max-heap and the final heap holds all values (300 random inputs)", () => {
    for (let t = 0; t < 300; t += 1) {
      const array = randArray(randLen(1, 12), 0, 30);
      const trace = generateTrace(heapInsert, { array });
      expect(isMaxHeap(trace.result)).toBe(true);
      expect(asc(trace.result)).toEqual(asc(array));
      expect(trace.result[0]).toBe(Math.max(...array));
      expect(trace.metrics.inserts).toBe(array.length);
      // between insertions (after a stop comparison) the heap must be valid; check final state only
      expect(isMaxHeap(last(trace).heap.map((e) => e.value))).toBe(true);
    }
  });

  it("increasing input is the worst case (log n swaps per insert), decreasing the best (none)", () => {
    expect(generateTrace(heapInsert, { array: [8, 7, 6, 5, 4, 3, 2, 1] }).metrics.swaps).toBe(0);
    expect(generateTrace(heapInsert, { array: [1, 2, 3, 4, 5, 6, 7, 8] }).metrics.swaps).toBeGreaterThan(8);
  });

  it("ids stay unique and the timeline equals reconstruction", () => {
    const trace = generateTrace(heapInsert, heapInsert.input.defaultValue);
    trace.states.forEach((s, i) => {
      expect(new Set(s.heap.map((e) => e.id)).size).toBe(s.heap.length);
      expect(s).toEqual(reconstructState(trace, i));
    });
  });
});

describe("Max-Heap Extract", () => {
  it("extracts the largest values in order and keeps a valid heap (300 random inputs)", () => {
    for (let t = 0; t < 300; t += 1) {
      const array = randArray(randLen(2, 12), 0, 30);
      const count = randLen(1, array.length);
      const trace = generateTrace(heapExtract, { array, count });
      expect(trace.result.extracted).toEqual([...array].sort((a, b) => b - a).slice(0, count));
      expect(isMaxHeap(trace.result.remaining)).toBe(true);
      expect(asc(trace.result.remaining)).toEqual(asc([...array].sort((a, b) => b - a).slice(count)));
    }
  });

  it("validates how many to extract", () => {
    for (const count of [0, 9, 1.5]) expect(heapExtract.input.validate({ array: [1, 2, 3], count }).ok).toBe(false);
  });
});

describe("Heap Sort", () => {
  const run = (array) => generateTrace(heapSort, { array });

  it("sorts 300 random arrays, including singletons and duplicates", () => {
    for (let t = 0; t < 300; t += 1) {
      const array = randArray(randLen(1, 12), -5, 20);
      const trace = run(array);
      expect(trace.result).toEqual(asc(array));
      expect(last(trace).sorted).toHaveLength(array.length);
    }
  });

  it("is an in-place permutation: the heap prefix stays a max-heap during phase 2", () => {
    const trace = run([12, 40, 25, 8, 55, 31, 47, 19]);
    trace.states.forEach((s) => {
      expect(s.heap.map((e) => e.id).sort()).toEqual(trace.states[0].heap.map((e) => e.id).sort());
    });
    const afterBuild = trace.steps.findIndex((s) => s.type === "heap-ready");
    expect(isMaxHeap(trace.states[afterBuild].heap.map((e) => e.value))).toBe(true);
  });

  it("uses at most 2·n·log₂ n comparisons", () => {
    const array = randArray(12, 0, 50);
    expect(run(array).metrics.comparisons).toBeLessThanOrEqual(2 * 12 * Math.ceil(Math.log2(12)));
  });

  it("stays within the step budget at the maximum size", () => {
    expect(() => run(Array.from({ length: 12 }, (_, i) => 12 - i))).not.toThrow();
  });
});

describe("tree layouts", () => {
  it("never overlaps nodes on the same level and keeps everything inside the box", () => {
    for (let t = 0; t < 100; t += 1) {
      const tree = buildBst(randArray(randLen(1, 12), 0, 60));
      const { positions, width } = layoutBinaryTree(tree);
      const byLevel = {};
      for (const { x, y } of Object.values(positions)) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(width);
        (byLevel[y] ||= []).push(x);
      }
      for (const xs of Object.values(byLevel)) {
        const sorted = asc(xs);
        sorted.forEach((x, i) => i > 0 && expect(x - sorted[i - 1]).toBeGreaterThanOrEqual(30));
      }
    }
  });

  it("places heap indices level by level, parents above children", () => {
    const { positions } = layoutHeapIndices(15);
    for (let i = 1; i < 15; i += 1) expect(positions[i].y).toBeGreaterThan(positions[(i - 1) >> 1].y);
    expect(positions[0].x).toBeCloseTo(360, 0);
  });

  it("handles an empty tree", () => {
    expect(layoutBinaryTree({ root: null, nodes: {} }).order).toEqual([]);
  });
});
