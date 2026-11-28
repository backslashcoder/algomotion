import { listPanel } from "../shared/panels";

const MAX_LENGTH = 8;
const PATTERN = /^[A-Za-z0-9]+$/;

const tableView = (a, b, dp) => ({
  corner: "a \\ b",
  rows: ["", ...a],
  cols: ["", ...b],
  cells: dp.map((row) => [...row]),
});

const lcsPanel = (chars) =>
  listPanel("lcs", "Common subsequence found by the traceback", chars.map((ch, i) => ({ id: `l${i}`, label: ch, tone: "done" })), {
    empty: "decided by the traceback",
    wide: true,
  });

/** Reference length (used by tests). */
export function lcsLength(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i += 1)
    for (let j = 1; j <= b.length; j += 1)
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[a.length][b.length];
}

export const lcs = {
  id: "lcs",
  slug: "longest-common-subsequence",
  name: "Longest Common Subsequence",
  category: "dynamic-programming",
  technique: "dynamic-programming",
  difficulty: "intermediate",
  keywords: ["lcs", "longest common subsequence", "dynamic programming", "strings", "dp table", "diff", "subsequence"],
  shortDescription:
    "Finds the longest sequence of characters that appears in both strings in the same order, by filling a table of prefix results.",
  problem:
    "Given two strings, find the length (and an example) of their longest common subsequence: characters taken in order from both strings, not necessarily next to each other.",
  whenToUse:
    "Text diffing (the idea behind git diff), DNA sequence comparison, plagiarism detection, version merging. Comparing every subsequence is exponential; the table solves it in O(m·n).",
  complexity: {
    time: { best: "O(m·n)", average: "O(m·n)", worst: "O(m·n)" },
    space: "O(m·n)",
  },
  visualization: { type: "table", config: { ariaLabel: "LCS table: longest common subsequence length for every pair of prefixes" } },
  inputEditor: "fields",
  pseudocode: [
    { id: "proc", text: "procedure LCS(a, b)", indent: 0 },
    { id: "init", text: "dp[i][0] ← 0 and dp[0][j] ← 0", indent: 1 },
    { id: "for", text: "for i ← 1 to |a|, for j ← 1 to |b|", indent: 1 },
    { id: "match", text: "if a[i] = b[j]: dp[i][j] ← dp[i − 1][j − 1] + 1", indent: 2 },
    { id: "differ", text: "else: dp[i][j] ← max(dp[i − 1][j], dp[i][j − 1])", indent: 2 },
    { id: "trace", text: "walk back from dp[|a|][|b|] to read off the subsequence", indent: 1 },
  ],
  metrics: [
    { key: "cells", label: "Cells filled", description: "Table cells computed so far." },
    { key: "matches", label: "Character matches", description: "Cells where the two characters were equal." },
  ],
  input: {
    defaultValue: { a: "ABCBDAB", b: "BDCABA" },
    limits: { minLength: 1, maxLength: MAX_LENGTH },
    fields: [
      { key: "a", kind: "text", label: "First string", placeholder: "ABCBDAB", help: `1–${MAX_LENGTH} letters or digits.` },
      { key: "b", kind: "text", label: "Second string", placeholder: "BDCABA" },
    ],
    examples: [
      { label: "Shared letters", build: () => ({ a: "AGGTAB", b: "GXTXAYB" }) },
      { label: "No overlap", build: () => ({ a: "ABC", b: "XYZ" }) },
      { label: "Identical", build: () => ({ a: "HELLO", b: "HELLO" }) },
    ],
    validate(raw) {
      const errors = [];
      for (const [key, label] of [["a", "First"], ["b", "Second"]]) {
        const text = typeof raw?.[key] === "string" ? raw[key].trim() : "";
        if (text.length < 1) errors.push(`${label} string: enter at least one character.`);
        else if (text.length > MAX_LENGTH) errors.push(`${label} string: use at most ${MAX_LENGTH} characters.`);
        else if (!PATTERN.test(text)) errors.push(`${label} string: use only letters and digits.`);
      }
      return errors.length ? { ok: false, errors } : { ok: true, value: { a: raw.a.trim(), b: raw.b.trim() } };
    },
  },
  describeInput: ({ a, b }) =>
    `Find the longest common subsequence of "${a}" and "${b}". dp[i][j] is the LCS length of the first i characters of the first string and the first j of the second; an empty prefix has LCS 0.`,
  createInitialState({ a, b }) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) =>
      Array.from({ length: b.length + 1 }, (_, j) => (i === 0 || j === 0 ? 0 : null)),
    );
    return { table: tableView(a, b, dp), path: [], panels: [lcsPanel([])] };
  },

  run({ a, b }, tracer) {
    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === 0 || j === 0 ? 0 : null)));

    for (let i = 1; i <= m; i += 1) {
      for (let j = 1; j <= n; j += 1) {
        const match = a[i - 1] === b[j - 1];
        tracer.emit({
          type: "consider",
          line: match ? "match" : "differ",
          explanation: match
            ? `"${a[i - 1]}" (first string, position ${i}) equals "${b[j - 1]}" (second string, position ${j}): extend the best subsequence of the shorter prefixes, dp[${i - 1}][${j - 1}] = ${dp[i - 1][j - 1]}, by one.`
            : `"${a[i - 1]}" ≠ "${b[j - 1]}": the best we can do is the larger of dropping a character from the first string (${dp[i - 1][j]}, above) or from the second (${dp[i][j - 1]}, left).`,
          focus: { active: [i, j], reading: match ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1]] },
          variables: { i, j, "a[i]": a[i - 1], "b[j]": b[j - 1] },
        });
        dp[i][j] = match ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
        tracer.count("cells");
        if (match) tracer.count("matches");
        tracer.emit({
          type: "fill",
          line: match ? "match" : "differ",
          explanation: `dp[${i}][${j}] = ${dp[i][j]}.`,
          patch: { table: tableView(a, b, dp) },
          focus: { active: [i, j] },
          variables: { "dp[i][j]": dp[i][j] },
        });
      }
    }

    // traceback (prefers moving up on ties)
    let i = m;
    let j = n;
    const path = [[i, j]];
    const chars = [];
    tracer.emit({
      type: "trace-start",
      line: "trace",
      explanation: `The table is full: the LCS length is dp[${m}][${n}] = ${dp[m][n]}. Walk back from the bottom-right corner to read off one such subsequence.`,
      patch: { path: [...path] },
      focus: { active: [i, j] },
    });
    while (i > 0 && j > 0) {
      let explanation;
      if (a[i - 1] === b[j - 1]) {
        chars.unshift(a[i - 1]);
        explanation = `"${a[i - 1]}" matches in both strings, so it is part of the subsequence. Move diagonally up and left.`;
        i -= 1;
        j -= 1;
      } else if (dp[i - 1][j] >= dp[i][j - 1]) {
        explanation = `No match here and the cell above (${dp[i - 1][j]}) is at least the cell to the left (${dp[i][j - 1]}), so move up.`;
        i -= 1;
      } else {
        explanation = `No match here and the cell to the left (${dp[i][j - 1]}) is larger than the cell above (${dp[i - 1][j]}), so move left.`;
        j -= 1;
      }
      path.push([i, j]);
      tracer.emit({
        type: "trace",
        line: "trace",
        explanation,
        patch: { path: [...path], panels: [lcsPanel(chars)] },
        focus: { active: [i, j] },
        variables: { i, j, subsequence: chars.join("") },
      });
    }

    tracer.emit({
      type: "complete",
      line: "trace",
      explanation: chars.length
        ? `Done: the longest common subsequence has length ${dp[m][n]}, for example "${chars.join("")}".`
        : `Done: the strings share no characters, so the LCS is empty (length 0).`,
      patch: { panels: [lcsPanel(chars)] },
    });
    return { length: dp[m][n], subsequence: chars.join("") };
  },
};
