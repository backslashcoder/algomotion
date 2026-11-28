import { listPanel } from "../shared/panels";

const MODES = [
  { id: "first", label: "Stop at the first solution" },
  { id: "all", label: "Find every solution" },
];

const solutionsPanel = (solutions) =>
  listPanel(
    "solutions",
    "Solutions found (column of the queen in each row)",
    solutions.map((s, i) => ({ id: `s${i}`, label: `[${s.map((c) => c + 1).join(", ")}]`, tone: "done" })),
    { empty: "none yet", wide: true },
  );

/** Is the placement (row-ordered column list) free of attacks? (used by tests) */
export function isValidPlacement(columns) {
  return columns.every((c, r) => columns.every((d, s) => r === s || (c !== d && Math.abs(c - d) !== Math.abs(r - s))));
}

export const nQueens = {
  id: "n-queens",
  slug: "n-queens",
  name: "N-Queens (Backtracking)",
  category: "recursion",
  technique: "backtracking",
  difficulty: "advanced",
  keywords: ["n queens", "backtracking", "chess", "recursion", "constraint", "pruning", "search"],
  shortDescription:
    "Places N queens on an N×N board so none attack each other, by trying squares row by row and undoing choices that lead nowhere.",
  problem:
    "Place N queens on an N×N chessboard so that no two queens share a row, a column or a diagonal.",
  whenToUse:
    "The template for backtracking: puzzles (Sudoku), scheduling, constraint satisfaction. Build a solution one choice at a time, abandon a partial solution as soon as it breaks a rule, and undo the last choice to try the next option.",
  complexity: {
    time: { best: "O(N!)", average: "O(N!)", worst: "O(N!)" },
    space: "O(N)",
  },
  visualization: { type: "board", config: {} },
  inputEditor: "fields",
  pseudocode: [
    { id: "proc", text: "procedure place(row)", indent: 0 },
    { id: "done", text: "if row = N: record the solution; return", indent: 1 },
    { id: "for", text: "for col ← 0 to N − 1", indent: 1 },
    { id: "safe", text: "if no queen attacks (row, col)", indent: 2 },
    { id: "put", text: "put a queen on (row, col)", indent: 3 },
    { id: "recurse", text: "place(row + 1)", indent: 3 },
    { id: "undo", text: "remove the queen (backtrack)", indent: 3 },
  ],
  metrics: [
    { key: "checks", label: "Squares tried", description: "Squares examined for safety." },
    { key: "placements", label: "Queens placed", description: "Times a queen was put on the board." },
    { key: "backtracks", label: "Backtracks", description: "Times a queen was removed to try something else." },
    { key: "solutions", label: "Solutions", description: "Complete placements found." },
  ],
  input: {
    defaultValue: { n: 4, mode: "all" },
    limits: { minLength: 4, maxLength: 6 },
    fields: [
      { key: "n", kind: "int", label: "Board size N (4 to 6)", placeholder: "4", help: "Whole number from 4 to 6, so the search stays short enough to follow." },
      { key: "mode", kind: "select", label: "Search", options: MODES },
    ],
    examples: [
      { label: "N = 4 (all)", build: () => ({ n: 4, mode: "all" }) },
      { label: "N = 5 (first)", build: () => ({ n: 5, mode: "first" }) },
      { label: "N = 6 (first)", build: () => ({ n: 6, mode: "first" }) },
    ],
    validate(raw) {
      const errors = [];
      if (!Number.isInteger(raw?.n) || raw.n < 4 || raw.n > 6) errors.push("N must be a whole number from 4 to 6.");
      if (!MODES.some((m) => m.id === raw?.mode)) errors.push("Choose a search mode.");
      return errors.length ? { ok: false, errors } : { ok: true, value: { n: raw.n, mode: raw.mode } };
    },
  },
  describeInput: ({ n, mode }) =>
    `Place ${n} queens on a ${n}×${n} board, one per row, so that none attack each other. ${mode === "first" ? "The search stops at the first solution." : "The search continues until every solution is found."}`,
  createInitialState: ({ n }) => ({ board: { n, queens: [] }, panels: [solutionsPanel([])] }),

  run({ n, mode }, tracer) {
    const queens = []; // [row, col]
    const solutions = [];
    let stop = false;
    const board = () => ({ n, queens: queens.map((q) => [...q]) });

    const place = (row) => {
      if (row === n) {
        solutions.push(queens.map(([, c]) => c));
        tracer.count("solutions");
        tracer.emit({
          type: "solution",
          line: "done",
          explanation: `All ${n} rows have a queen: solution ${solutions.length} found, with queens in columns [${solutions.at(-1).map((c) => c + 1).join(", ")}].`,
          patch: { panels: [solutionsPanel(solutions)] },
          focus: { row: undefined },
          variables: { solutions: solutions.length },
        });
        if (mode === "first") stop = true;
        return;
      }
      let placedHere = false;
      for (let col = 0; col < n && !stop; col += 1) {
        const attackers = queens.filter(([r, c]) => c === col || Math.abs(r - row) === Math.abs(c - col));
        tracer.count("checks");
        tracer.emit({
          type: "try",
          line: "safe",
          explanation:
            attackers.length === 0
              ? `Try row ${row + 1}, column ${col + 1}: no queen attacks this square.`
              : `Try row ${row + 1}, column ${col + 1}: attacked by ${attackers.map(([r, c]) => `the queen at (${r + 1}, ${c + 1}) (same ${c === col ? "column" : "diagonal"})`).join(" and ")}. Skip it.`,
          focus: { trying: [row, col], attackers, row },
          variables: { row: row + 1, col: col + 1, "queens placed": queens.length },
        });
        if (attackers.length > 0) continue;

        queens.push([row, col]);
        placedHere = true;
        tracer.count("placements");
        tracer.emit({
          type: "place",
          line: "put",
          explanation: `Put a queen on row ${row + 1}, column ${col + 1}. Now solve the remaining ${n - row - 1} row${n - row - 1 === 1 ? "" : "s"}.`,
          patch: { board: board() },
          focus: { placed: [row, col], row: row + 1 < n ? row + 1 : undefined },
          variables: { "queens placed": queens.length },
        });
        place(row + 1);
        if (stop) return;
        queens.pop();
        tracer.count("backtracks");
        tracer.emit({
          type: "backtrack",
          line: "undo",
          explanation: `Backtrack: remove the queen from row ${row + 1}, column ${col + 1} and try the next column in that row.`,
          patch: { board: board() },
          focus: { removed: [row, col], row },
          variables: { "queens placed": queens.length },
        });
      }
      if (!stop && !placedHere && row > 0) {
        tracer.emit({
          type: "dead-end",
          line: "for",
          explanation: `No column in row ${row + 1} is safe, so the queens placed so far cannot lead to a solution. Return to row ${row} and change its queen.`,
          focus: { row },
          variables: { row: row + 1 },
        });
      }
    };

    place(0);
    tracer.emit({
      type: "complete",
      line: "done",
      explanation: solutions.length
        ? `Done: ${solutions.length} solution${solutions.length === 1 ? "" : "s"} found${mode === "first" ? " (stopped at the first)" : ""}.`
        : `Done: no placement of ${n} queens exists.`,
      patch: { panels: [solutionsPanel(solutions)] },
    });
    return { solutions, count: solutions.length };
  },
};
