/**
 * Max-heap sift helpers that narrate themselves through the tracer.
 * A heap is an array of `{ id, value }` (ids are stable so renderers can animate elements).
 *
 * ctx = { tracer, heap, lines: { compare, swap }, patch(): extra state patch merged into swaps }
 */

const parentOf = (i) => (i - 1) >> 1;

const heapPatch = (ctx) => ({ heap: ctx.heap.map((e) => ({ ...e })), ...(ctx.patch?.() ?? {}) });

/** Move heap[i] up while it is larger than its parent. Returns its final index. */
export function siftUp(ctx, start) {
  const { tracer, heap, lines } = ctx;
  let i = start;
  while (i > 0) {
    const p = parentOf(i);
    tracer.count("comparisons");
    const mustSwap = heap[p].value < heap[i].value;
    tracer.emit({
      type: "compare",
      line: lines.compare,
      explanation: mustSwap
        ? `Compare ${heap[i].value} (index ${i}) with its parent ${heap[p].value} (index ${p}). The child is larger, so they must swap to restore the max-heap property.`
        : `Compare ${heap[i].value} (index ${i}) with its parent ${heap[p].value} (index ${p}). The parent is at least as large, so the heap property holds and sifting stops.`,
      focus: { comparing: [i, p], pointers: { i } },
      variables: { i, parent: p, "heap[i]": heap[i].value, "heap[parent]": heap[p].value },
    });
    if (!mustSwap) break;
    [heap[i], heap[p]] = [heap[p], heap[i]];
    tracer.count("swaps");
    tracer.emit({
      type: "swap",
      line: lines.swap,
      explanation: `Swap indices ${i} and ${p}: ${heap[p].value} moves up.`,
      patch: heapPatch(ctx),
      focus: { swapping: [i, p], pointers: { i: p } },
      variables: { i: p },
    });
    i = p;
  }
  return i;
}

/** Move heap[start] down within the first `size` elements until both children are smaller. */
export function siftDown(ctx, start, size) {
  const { tracer, heap, lines } = ctx;
  let i = start;
  for (;;) {
    const left = 2 * i + 1;
    const right = left + 1;
    if (left >= size) {
      tracer.emit({
        type: "leaf",
        line: lines.compare,
        explanation: `Index ${i} (${heap[i].value}) has no children inside the heap, so it is in place.`,
        focus: { active: [i], pointers: { i } },
        variables: { i, size },
      });
      break;
    }

    let child = left;
    if (right < size) {
      tracer.count("comparisons");
      child = heap[right].value > heap[left].value ? right : left;
      tracer.emit({
        type: "compare-children",
        line: lines.compare,
        explanation: `Compare the children of index ${i}: ${heap[left].value} (index ${left}) and ${heap[right].value} (index ${right}). The larger one, ${heap[child].value}, is the candidate to move up.`,
        focus: { comparing: [left, right], active: [i], pointers: { i } },
        variables: { i, left, right },
      });
    }

    tracer.count("comparisons");
    const mustSwap = heap[child].value > heap[i].value;
    tracer.emit({
      type: "compare",
      line: lines.compare,
      explanation: mustSwap
        ? `Compare ${heap[i].value} (index ${i}) with its larger child ${heap[child].value} (index ${child}). The child is larger, so swap them.`
        : `Compare ${heap[i].value} (index ${i}) with its larger child ${heap[child].value} (index ${child}). The parent is at least as large, so it is in place.`,
      focus: { comparing: [i, child], pointers: { i } },
      variables: { i, child, "heap[i]": heap[i].value, "heap[child]": heap[child].value },
    });
    if (!mustSwap) break;
    [heap[i], heap[child]] = [heap[child], heap[i]];
    tracer.count("swaps");
    tracer.emit({
      type: "swap",
      line: lines.swap,
      explanation: `Swap indices ${i} and ${child}: ${heap[i].value} moves up, ${heap[child].value} moves down.`,
      patch: heapPatch(ctx),
      focus: { swapping: [i, child], pointers: { i: child } },
      variables: { i: child },
    });
    i = child;
  }
  return i;
}

/** Is `heap[0..size)` a valid max-heap? (used by tests) */
export function isMaxHeap(values, size = values.length) {
  for (let i = 1; i < size; i += 1) if (values[(i - 1) >> 1] < values[i]) return false;
  return true;
}
