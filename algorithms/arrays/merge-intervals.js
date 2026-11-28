const MAX_INTERVALS = 8;
const MAX_VALUE = 30;

const axisOf = (intervals) => ({
  min: Math.min(...intervals.map((i) => i.start)),
  max: Math.max(...intervals.map((i) => i.end)),
});

/** Reference: merge touching/overlapping intervals (used by tests). */
export function mergeReference(pairs) {
  const sorted = pairs.map(([a, b]) => [a, b]).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const out = [];
  for (const [a, b] of sorted) {
    const last = out[out.length - 1];
    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}

export const mergeIntervals = {
  id: "merge-intervals",
  slug: "merge-intervals",
  name: "Merge Intervals",
  category: "arrays",
  technique: "intervals",
  difficulty: "intermediate",
  keywords: ["intervals", "merge", "overlap", "sort", "sweep", "calendar", "meeting rooms", "ranges"],
  shortDescription:
    "Combines overlapping ranges: sort them by start, then sweep once, extending the current block whenever the next range overlaps it.",
  problem:
    "Given a list of intervals [start, end], merge all that overlap (intervals that merely touch, like [1,4] and [4,5], also merge) and return the smallest set of disjoint intervals covering the same ranges.",
  whenToUse:
    "Calendars and meeting rooms, merging time ranges, IP/port ranges, text highlights, any “union of ranges” problem. Sorting first guarantees that only the most recent block can overlap the next interval, so one pass is enough.",
  complexity: {
    time: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)" },
    space: "O(n)",
  },
  visualization: { type: "intervals", config: {} },
  inputEditor: "fields",
  pseudocode: [
    { id: "proc", text: "procedure mergeIntervals(I)", indent: 0 },
    { id: "sort", text: "sort I by start", indent: 1 },
    { id: "init", text: "merged ← [I[0]]", indent: 1 },
    { id: "for", text: "for each next interval (s, e)", indent: 1 },
    { id: "overlap", text: "if s ≤ end of the last merged block", indent: 2 },
    { id: "extend", text: "end of last block ← max(end, e)", indent: 3 },
    { id: "new", text: "else: append (s, e) as a new block", indent: 2 },
    { id: "done", text: "return merged", indent: 1 },
  ],
  metrics: [
    { key: "comparisons", label: "Overlap checks", description: "Times an interval's start was compared with the open block's end." },
    { key: "merges", label: "Merges", description: "Times an interval was absorbed into the open block." },
    { key: "blocks", label: "Merged blocks", description: "Disjoint blocks in the output so far." },
  ],
  input: {
    defaultValue: { intervals: [[8, 10], [1, 3], [15, 18], [2, 6], [9, 12]] },
    limits: { minLength: 1, maxLength: MAX_INTERVALS },
    fields: [
      {
        key: "intervals",
        kind: "int-pairs",
        label: "Intervals [start, end]",
        placeholder: "[1,3] [2,6] [8,10] [15,18]",
        help: `1–${MAX_INTERVALS} intervals with whole numbers from 0 to ${MAX_VALUE}, start ≤ end.`,
      },
    ],
    examples: [
      { label: "Random", build: () => ({ intervals: Array.from({ length: 6 }, () => { const a = Math.floor(Math.random() * 20); return [a, a + 1 + Math.floor(Math.random() * 6)]; }) }) },
      { label: "Touching ranges", build: () => ({ intervals: [[1, 4], [4, 5], [7, 9]] }) },
      { label: "Nested", build: () => ({ intervals: [[1, 10], [2, 3], [4, 8], [12, 14]] }) },
      { label: "No overlaps", build: () => ({ intervals: [[1, 2], [4, 5], [7, 8]] }) },
    ],
    validate(raw) {
      const list = raw?.intervals;
      const errors = [];
      if (!Array.isArray(list) || list.length < 1) errors.push("Enter at least one interval.");
      else {
        if (list.length > MAX_INTERVALS) errors.push(`Use at most ${MAX_INTERVALS} intervals (you entered ${list.length}).`);
        if (list.some(([a, b]) => !Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b > MAX_VALUE || a > MAX_VALUE || b < 0)) {
          errors.push(`Every number must be a whole number from 0 to ${MAX_VALUE}.`);
        } else if (list.some(([a, b]) => a > b)) {
          errors.push("Each interval needs start ≤ end.");
        }
      }
      return errors.length ? { ok: false, errors } : { ok: true, value: { intervals: list.map(([a, b]) => [a, b]) } };
    },
  },
  describeInput: ({ intervals }) =>
    `Merge the ${intervals.length} intervals ${intervals.map(([a, b]) => `[${a}, ${b}]`).join(", ")} into the smallest set of non-overlapping intervals.`,
  createInitialState({ intervals }) {
    const items = intervals.map(([start, end], i) => ({ id: `i${i}`, start, end }));
    return { intervals: items, merged: [], axis: axisOf(items), cursor: null, open: false };
  },

  run({ intervals }, tracer) {
    const items = intervals.map(([start, end], i) => ({ id: `i${i}`, start, end }));
    const axis = axisOf(items);
    const sorted = [...items].sort((a, b) => a.start - b.start || a.end - b.end || a.id.localeCompare(b.id));
    const alreadySorted = sorted.every((item, i) => item.id === items[i].id);
    const merged = [];
    const done = new Set();
    const view = (open = true) => ({
      intervals: sorted.map((item) => ({ ...item, tone: done.has(item.id) ? "done" : undefined })),
      merged: merged.map((m) => ({ ...m })),
      cursor: merged.length ? merged.at(-1).end : null,
      open: open && merged.length > 0,
    });

    tracer.emit({
      type: "sort",
      line: "sort",
      explanation: alreadySorted
        ? `Sort the intervals by start. They are already in order.`
        : `Sort the intervals by start value, so any interval that overlaps the open block must come right after it. (Rows move to their sorted positions.)`,
      patch: { ...view(false), axis },
      variables: { n: items.length },
    });

    merged.push({ id: "m0", start: sorted[0].start, end: sorted[0].end });
    done.add(sorted[0].id);
    tracer.setMetric("blocks", 1);
    tracer.emit({
      type: "open-block",
      line: "init",
      explanation: `Start the first merged block with the earliest interval, [${sorted[0].start}, ${sorted[0].end}].`,
      patch: view(),
      focus: { current: sorted[0].id },
    });

    for (let i = 1; i < sorted.length; i += 1) {
      const item = sorted[i];
      const open = merged.at(-1);
      tracer.count("comparisons");
      const overlaps = item.start <= open.end;
      tracer.emit({
        type: "compare",
        line: "overlap",
        explanation: overlaps
          ? `Next interval [${item.start}, ${item.end}]: its start ${item.start} is ≤ the open block's end ${open.end}, so they overlap${item.start === open.end ? " (they touch)" : ""}.`
          : `Next interval [${item.start}, ${item.end}]: its start ${item.start} is greater than the open block's end ${open.end}, so there is a gap. It cannot overlap this block or any earlier one.`,
        focus: { current: item.id },
        variables: { start: item.start, "block end": open.end },
      });

      if (overlaps) {
        const before = open.end;
        open.end = Math.max(open.end, item.end);
        done.add(item.id);
        tracer.count("merges");
        tracer.emit({
          type: "merge",
          line: "extend",
          explanation:
            item.end > before
              ? `Merge: extend the open block's end to max(${before}, ${item.end}) = ${open.end}. The block is now [${open.start}, ${open.end}].`
              : `Merge: [${item.start}, ${item.end}] lies completely inside the block, so its end stays max(${before}, ${item.end}) = ${open.end}.`,
          patch: view(),
          focus: { current: item.id },
          variables: { block: `[${open.start}, ${open.end}]` },
        });
      } else {
        merged.push({ id: `m${merged.length}`, start: item.start, end: item.end });
        done.add(item.id);
        tracer.setMetric("blocks", merged.length);
        tracer.emit({
          type: "new-block",
          line: "new",
          explanation: `The previous block [${open.start}, ${open.end}] is finished. Start a new block with [${item.start}, ${item.end}].`,
          patch: view(),
          focus: { current: item.id },
          variables: { blocks: merged.length },
        });
      }
    }

    tracer.emit({
      type: "complete",
      line: "done",
      explanation: `Done: ${merged.length} merged interval${merged.length === 1 ? "" : "s"}: ${merged.map((m) => `[${m.start}, ${m.end}]`).join(", ")}.`,
      patch: view(false),
    });
    return merged.map((m) => [m.start, m.end]);
  },
};
