import { listPanel } from "../shared/panels";

const MAX_ITEMS = 5;
const MAX_CAPACITY = 12;

const tableView = (rows, cols, cells, corner) => ({ corner, rows, cols, cells: cells.map((row) => [...row]) });

/** Reference solution (used by tests). */
export function knapsackBest(weights, values, capacity) {
  const dp = Array(capacity + 1).fill(0);
  weights.forEach((w, i) => {
    for (let c = capacity; c >= w; c -= 1) dp[c] = Math.max(dp[c], dp[c - w] + values[i]);
  });
  return dp[capacity];
}

export const knapsack = {
  id: "knapsack-01",
  slug: "knapsack-01",
  name: "0/1 Knapsack",
  category: "dynamic-programming",
  technique: "dynamic-programming",
  difficulty: "intermediate",
  keywords: ["knapsack", "dynamic programming", "dp table", "optimization", "subset", "weights values", "capacity"],
  shortDescription:
    "Chooses the most valuable set of items that fits a weight limit by filling a table of best values for every item prefix and capacity.",
  problem:
    "Given items with weights and values and a knapsack with a weight capacity, pick each item at most once to maximise the total value without exceeding the capacity.",
  whenToUse:
    "Resource-allocation problems where every choice is take-it-or-leave-it: budgeting, cargo loading, subset sum. Brute force tries 2ⁿ subsets; dynamic programming needs only n × capacity table cells.",
  complexity: {
    time: { best: "O(n·W)", average: "O(n·W)", worst: "O(n·W)" },
    space: "O(n·W)",
  },
  visualization: { type: "table", config: { ariaLabel: "Knapsack table: best value for each number of items and capacity" } },
  inputEditor: "fields",
  pseudocode: [
    { id: "proc", text: "procedure knapsack(w[], v[], W)", indent: 0 },
    { id: "init", text: "dp[0][c] ← 0 for every capacity c", indent: 1 },
    { id: "for", text: "for i ← 1 to n, for c ← 0 to W", indent: 1 },
    { id: "skip", text: "if w[i] > c: dp[i][c] ← dp[i − 1][c]", indent: 2 },
    { id: "choose", text: "else: dp[i][c] ← max(dp[i − 1][c], v[i] + dp[i − 1][c − w[i]])", indent: 2 },
    { id: "trace", text: "walk back from dp[n][W] to find the chosen items", indent: 1 },
  ],
  metrics: [
    { key: "cells", label: "Cells filled", description: "Table cells computed so far." },
    { key: "choices", label: "Take-or-skip decisions", description: "Cells where the item fit, so both options were compared." },
    { key: "taken", label: "Items taken", description: "Items found by the traceback so far." },
  ],
  input: {
    defaultValue: { weights: [2, 3, 4, 5], values: [3, 4, 5, 6], capacity: 8 },
    limits: { minLength: 1, maxLength: MAX_ITEMS },
    fields: [
      { key: "weights", kind: "int-list", label: "Item weights", placeholder: "2, 3, 4, 5", help: `1–${MAX_ITEMS} whole numbers from 1 to 9.` },
      { key: "values", kind: "int-list", label: "Item values", placeholder: "3, 4, 5, 6", help: "One value per item, from 0 to 99." },
      { key: "capacity", kind: "int", label: "Knapsack capacity", placeholder: "8", help: `A whole number from 1 to ${MAX_CAPACITY}.` },
    ],
    examples: [
      { label: "Classic", build: () => ({ weights: [1, 3, 4, 5], values: [1, 4, 5, 7], capacity: 7 }) },
      { label: "Nothing fits well", build: () => ({ weights: [5, 6, 7], values: [10, 12, 14], capacity: 4 }) },
      { label: "Greedy fails", build: () => ({ weights: [1, 2, 3], values: [6, 10, 12], capacity: 5 }) },
    ],
    validate(raw) {
      const errors = [];
      const { weights, values, capacity } = raw ?? {};
      if (!Array.isArray(weights) || weights.length < 1 || weights.length > MAX_ITEMS) {
        errors.push(`Use between 1 and ${MAX_ITEMS} items.`);
      } else {
        if (!Array.isArray(values) || values.length !== weights.length) errors.push("Give exactly one value for every weight.");
        if (weights.some((w) => !Number.isInteger(w) || w < 1 || w > 9)) errors.push("Weights must be whole numbers from 1 to 9.");
        if (Array.isArray(values) && values.some((v) => !Number.isInteger(v) || v < 0 || v > 99)) errors.push("Values must be whole numbers from 0 to 99.");
      }
      if (!Number.isInteger(capacity) || capacity < 1 || capacity > MAX_CAPACITY) errors.push(`Capacity must be a whole number from 1 to ${MAX_CAPACITY}.`);
      return errors.length
        ? { ok: false, errors }
        : { ok: true, value: { weights: [...weights], values: [...values], capacity } };
    },
  },
  describeInput: ({ weights, values, capacity }) =>
    `${weights.length} items (weights ${weights.join(", ")}; values ${values.join(", ")}) and a knapsack of capacity ${capacity}. dp[i][c] is the best value using the first i items with capacity c. Row 0 (no items) is all zeros.`,
  createInitialState({ weights, values, capacity }) {
    const rows = ["0 items", ...weights.map((w, i) => `item ${i + 1} (w=${w}, v=${values[i]})`)];
    const cols = Array.from({ length: capacity + 1 }, (_, c) => String(c));
    const cells = rows.map((_, i) => cols.map(() => (i === 0 ? 0 : null)));
    return {
      table: tableView(rows, cols, cells, "items \\ capacity"),
      path: [],
      panels: [listPanel("chosen", "Items in the knapsack", [], { empty: "decided by the traceback", wide: true })],
    };
  },

  run({ weights, values, capacity }, tracer) {
    const m = weights.length;
    const rows = ["0 items", ...weights.map((w, i) => `item ${i + 1} (w=${w}, v=${values[i]})`)];
    const cols = Array.from({ length: capacity + 1 }, (_, c) => String(c));
    const dp = rows.map((_, i) => Array.from({ length: capacity + 1 }, () => (i === 0 ? 0 : null)));
    const view = () => tableView(rows, cols, dp, "items \\ capacity");

    for (let i = 1; i <= m; i += 1) {
      const w = weights[i - 1];
      const v = values[i - 1];
      for (let c = 0; c <= capacity; c += 1) {
        const above = dp[i - 1][c];
        const fits = w <= c;
        const reading = fits ? [[i - 1, c], [i - 1, c - w]] : [[i - 1, c]];
        const take = fits ? v + dp[i - 1][c - w] : null;
        tracer.emit({
          type: "consider",
          line: fits ? "choose" : "skip",
          explanation: fits
            ? `Item ${i} (weight ${w}, value ${v}) fits in capacity ${c}. Skip it: ${above} (cell above). Take it: ${v} + ${dp[i - 1][c - w]} (the best for capacity ${c} − ${w} = ${c - w} with the earlier items) = ${take}. Keep the larger.`
            : `Item ${i} weighs ${w}, more than the capacity ${c}, so it cannot be taken: copy ${above} from the cell above.`,
          focus: { active: [i, c], reading },
          variables: { i, c, weight: w, value: v, skip: above, take: take ?? "n/a" },
        });
        dp[i][c] = fits ? Math.max(above, take) : above;
        tracer.count("cells");
        if (fits) tracer.count("choices");
        tracer.emit({
          type: "fill",
          line: fits ? "choose" : "skip",
          explanation: `dp[${i}][${c}] = ${dp[i][c]}.${fits ? (take > above ? " Taking the item is better." : take === above ? " Both options tie, so we skip the item." : " Skipping the item is better.") : ""}`,
          patch: { table: view() },
          focus: { active: [i, c] },
          variables: { "dp[i][c]": dp[i][c] },
        });
      }
    }

    // traceback
    const path = [[m, capacity]];
    const chosen = [];
    let c = capacity;
    tracer.emit({
      type: "trace-start",
      line: "trace",
      explanation: `The table is full: the best value is dp[${m}][${capacity}] = ${dp[m][capacity]}. Walk back to find which items produced it.`,
      patch: { path: [...path] },
      focus: { active: [m, capacity] },
    });
    for (let i = m; i >= 1; i -= 1) {
      const taken = dp[i][c] !== dp[i - 1][c];
      if (taken) {
        chosen.unshift(i - 1);
        tracer.count("taken");
        c -= weights[i - 1];
      }
      path.push([i - 1, c]);
      tracer.emit({
        type: taken ? "took" : "skipped",
        line: "trace",
        explanation: taken
          ? `dp[${i}][${c + weights[i - 1]}] differs from the cell above, so item ${i} (weight ${weights[i - 1]}, value ${values[i - 1]}) was taken. Move up and left to capacity ${c}.`
          : `dp[${i}][${c}] equals the cell above, so item ${i} was not needed. Move up.`,
        patch: {
          path: [...path],
          panels: [listPanel("chosen", "Items in the knapsack", chosen.map((idx) => ({ id: `i${idx}`, label: `item ${idx + 1}`, sub: `w=${weights[idx]}, v=${values[idx]}`, tone: "done" })), { empty: "none", wide: true })],
        },
        focus: { active: [i - 1, c] },
        variables: { item: i, taken },
      });
    }

    const totalWeight = chosen.reduce((s, idx) => s + weights[idx], 0);
    tracer.emit({
      type: "complete",
      line: "trace",
      explanation: chosen.length
        ? `Done: take ${chosen.map((idx) => `item ${idx + 1}`).join(", ")} for a total value of ${dp[m][capacity]} and weight ${totalWeight} (capacity ${capacity}).`
        : `Done: no item fits, so the best value is 0.`,
    });
    return { best: dp[m][capacity], items: chosen, weight: totalWeight };
  },
};
