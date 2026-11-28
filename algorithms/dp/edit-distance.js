import { listPanel } from "../shared/panels";

const MAX_LENGTH = 7;
const PATTERN = /^[A-Za-z0-9]+$/;

const tableView = (a, b, dp) => ({
  corner: "from \\ to",
  rows: ["", ...a],
  cols: ["", ...b],
  cells: dp.map((row) => [...row]),
});

const opsPanel = (ops) =>
  listPanel(
    "ops",
    "Edit operations (turn the first string into the second)",
    ops.map((op, i) => ({ id: `o${i}`, label: op.label, tone: op.type === "match" ? undefined : "move" })),
    { empty: "decided by the traceback", wide: true },
  );

/** Reference distance (used by tests). */
export function editDistanceValue(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i += 1)
    for (let j = 1; j <= b.length; j += 1)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

/** Apply operations produced by the traceback to `a` (used by tests). */
export function applyOps(a, ops) {
  let out = "";
  let i = 0;
  for (const op of ops) {
    if (op.type === "match") { out += a[i]; i += 1; }
    else if (op.type === "replace") { out += op.to; i += 1; }
    else if (op.type === "delete") { i += 1; }
    else if (op.type === "insert") { out += op.to; }
  }
  return out;
}

export const editDistance = {
  id: "edit-distance",
  slug: "edit-distance",
  name: "Edit Distance (Levenshtein)",
  category: "dynamic-programming",
  technique: "dynamic-programming",
  difficulty: "advanced",
  keywords: ["edit distance", "levenshtein", "dynamic programming", "strings", "spell check", "insert delete replace", "dp table"],
  shortDescription:
    "Counts the fewest single-character insertions, deletions and replacements needed to turn one string into another.",
  problem:
    "Given two strings, find the minimum number of operations (insert a character, delete a character, replace a character) that transform the first into the second.",
  whenToUse:
    "Spell checking and autocorrect, fuzzy search, DNA alignment, diffing. The table stores the cheapest way to convert every prefix of the first string into every prefix of the second.",
  complexity: {
    time: { best: "O(m·n)", average: "O(m·n)", worst: "O(m·n)" },
    space: "O(m·n)",
  },
  visualization: { type: "table", config: { ariaLabel: "Edit distance table: cost of converting each prefix of the first string into each prefix of the second" } },
  inputEditor: "fields",
  pseudocode: [
    { id: "proc", text: "procedure editDistance(a, b)", indent: 0 },
    { id: "init", text: "dp[i][0] ← i and dp[0][j] ← j", indent: 1 },
    { id: "for", text: "for i ← 1 to |a|, for j ← 1 to |b|", indent: 1 },
    { id: "match", text: "if a[i] = b[j]: dp[i][j] ← dp[i − 1][j − 1]", indent: 2 },
    { id: "min", text: "else: dp[i][j] ← 1 + min(dp[i − 1][j − 1], dp[i − 1][j], dp[i][j − 1])", indent: 2 },
    { id: "trace", text: "walk back to list the operations", indent: 1 },
  ],
  metrics: [
    { key: "cells", label: "Cells filled", description: "Table cells computed so far." },
    { key: "operations", label: "Edits found", description: "Insertions, deletions and replacements found by the traceback." },
  ],
  input: {
    defaultValue: { a: "kitten", b: "sitting" },
    limits: { minLength: 1, maxLength: MAX_LENGTH },
    fields: [
      { key: "a", kind: "text", label: "From (first string)", placeholder: "kitten", help: `1–${MAX_LENGTH} letters or digits.` },
      { key: "b", kind: "text", label: "To (second string)", placeholder: "sitting" },
    ],
    examples: [
      { label: "horse → ros", build: () => ({ a: "horse", b: "ros" }) },
      { label: "Identical", build: () => ({ a: "same", b: "same" }) },
      { label: "Completely different", build: () => ({ a: "abc", b: "xyz" }) },
    ],
    validate(raw) {
      const errors = [];
      for (const [key, label] of [["a", "From"], ["b", "To"]]) {
        const text = typeof raw?.[key] === "string" ? raw[key].trim() : "";
        if (text.length < 1) errors.push(`${label} string: enter at least one character.`);
        else if (text.length > MAX_LENGTH) errors.push(`${label} string: use at most ${MAX_LENGTH} characters.`);
        else if (!PATTERN.test(text)) errors.push(`${label} string: use only letters and digits.`);
      }
      return errors.length ? { ok: false, errors } : { ok: true, value: { a: raw.a.trim(), b: raw.b.trim() } };
    },
  },
  describeInput: ({ a, b }) =>
    `Turn "${a}" into "${b}" with the fewest insertions, deletions and replacements. dp[i][j] is the cost of converting the first i characters of "${a}" into the first j of "${b}". The first row and column are the cost of building or erasing a whole prefix.`,
  createInitialState({ a, b }) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) =>
      Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : null)),
    );
    return { table: tableView(a, b, dp), path: [], panels: [opsPanel([])] };
  },

  run({ a, b }, tracer) {
    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : null)));

    for (let i = 1; i <= m; i += 1) {
      for (let j = 1; j <= n; j += 1) {
        const same = a[i - 1] === b[j - 1];
        const diag = dp[i - 1][j - 1];
        const up = dp[i - 1][j];
        const left = dp[i][j - 1];
        tracer.emit({
          type: "consider",
          line: same ? "match" : "min",
          explanation: same
            ? `"${a[i - 1]}" = "${b[j - 1]}": no edit is needed, so the cost equals the diagonal cell, ${diag}.`
            : `"${a[i - 1]}" ≠ "${b[j - 1]}". Replace: ${diag} + 1 = ${diag + 1} (diagonal). Delete "${a[i - 1]}": ${up} + 1 = ${up + 1} (above). Insert "${b[j - 1]}": ${left} + 1 = ${left + 1} (left). Take the cheapest.`,
          focus: { active: [i, j], reading: same ? [[i - 1, j - 1]] : [[i - 1, j - 1], [i - 1, j], [i, j - 1]] },
          variables: { i, j, "a[i]": a[i - 1], "b[j]": b[j - 1] },
        });
        dp[i][j] = same ? diag : 1 + Math.min(diag, up, left);
        tracer.count("cells");
        tracer.emit({
          type: "fill",
          line: same ? "match" : "min",
          explanation: `dp[${i}][${j}] = ${dp[i][j]}.`,
          patch: { table: tableView(a, b, dp) },
          focus: { active: [i, j] },
          variables: { "dp[i][j]": dp[i][j] },
        });
      }
    }

    // traceback
    let i = m;
    let j = n;
    const path = [[i, j]];
    const ops = [];
    tracer.emit({
      type: "trace-start",
      line: "trace",
      explanation: `The table is full: the edit distance is dp[${m}][${n}] = ${dp[m][n]}. Walk back to find one cheapest sequence of edits.`,
      patch: { path: [...path] },
      focus: { active: [i, j] },
    });
    while (i > 0 || j > 0) {
      let op;
      if (i > 0 && j > 0 && a[i - 1] === b[j - 1] && dp[i][j] === dp[i - 1][j - 1]) {
        op = { type: "match", label: `keep ${a[i - 1]}` };
        i -= 1;
        j -= 1;
      } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
        op = { type: "replace", label: `replace ${a[i - 1]} → ${b[j - 1]}`, to: b[j - 1] };
        i -= 1;
        j -= 1;
      } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
        op = { type: "delete", label: `delete ${a[i - 1]}` };
        i -= 1;
      } else {
        op = { type: "insert", label: `insert ${b[j - 1]}`, to: b[j - 1] };
        j -= 1;
      }
      ops.unshift(op);
      if (op.type !== "match") tracer.count("operations");
      path.push([i, j]);
      tracer.emit({
        type: "trace",
        line: "trace",
        explanation:
          op.type === "match"
            ? `The characters match and the cost did not change: keep "${op.label.slice(5)}". Move diagonally.`
            : `The cost dropped by one here: ${op.label}.`,
        patch: { path: [...path], panels: [opsPanel(ops)] },
        focus: { active: [i, j] },
        variables: { i, j },
      });
    }

    const edits = ops.filter((o) => o.type !== "match").length;
    tracer.emit({
      type: "complete",
      line: "trace",
      explanation: `Done: "${a}" becomes "${b}" with ${edits} edit${edits === 1 ? "" : "s"}.`,
      patch: { panels: [opsPanel(ops)] },
    });
    return { distance: dp[m][n], ops: ops.map(({ type, to }) => ({ type, ...(to ? { to } : {}) })) };
  },
};
