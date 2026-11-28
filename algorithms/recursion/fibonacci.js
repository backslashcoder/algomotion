import { mapPanel, stackPanel } from "../shared/panels";

const view = (root, nodes) => ({ root, nodes: structuredClone(nodes) });

/** Reference values (used by tests). */
export function fibonacciValue(n) {
  let a = 0;
  let b = 1;
  for (let i = 0; i < n; i += 1) [a, b] = [b, a + b];
  return a;
}

/** Number of calls the naive recursion makes: 2·fib(n + 1) − 1. */
export const naiveCallCount = (n) => 2 * fibonacciValue(n + 1) - 1;

function createFibonacci({ memo }) {
  const maxN = memo ? 10 : 6;
  const panelsFor = (stack, memoMap) => [
    stackPanel(
      "stack",
      "Call stack",
      stack.map((frame) => ({ id: frame.id, label: `fib(${frame.n})`, sub: `depth ${frame.depth}` })),
      { empty: "no active calls", wide: !memo },
    ),
    ...(memo
      ? [
          mapPanel(
            "memo",
            "Memo table: n → fib(n)",
            [...memoMap].map(([n, value]) => ({ id: `m${n}`, label: `fib(${n})`, sub: String(value) })),
            { empty: "empty" },
          ),
        ]
      : []),
  ];

  return {
    id: memo ? "fibonacci-memoization" : "fibonacci-recursion",
    slug: memo ? "fibonacci-memoization" : "fibonacci-recursion",
    name: memo ? "Fibonacci with Memoization" : "Fibonacci: Naive Recursion",
    category: memo ? "dynamic-programming" : "recursion",
    technique: memo ? "memoization" : "recursion",
    difficulty: memo ? "intermediate" : "beginner",
    keywords: memo
      ? ["fibonacci", "memoization", "caching", "dynamic programming", "top down", "overlapping subproblems", "call tree"]
      : ["fibonacci", "recursion", "call tree", "call stack", "exponential", "overlapping subproblems"],
    shortDescription: memo
      ? "Speeds up Fibonacci from exponential to linear time by remembering each result the first time it is computed."
      : "Shows how the textbook recursive Fibonacci recomputes the same values again and again, as a growing call tree.",
    problem:
      "Compute the nth Fibonacci number, where fib(0) = 0, fib(1) = 1 and fib(n) = fib(n − 1) + fib(n − 2).",
    whenToUse: memo
      ? "Whenever a recursive solution solves the same subproblem repeatedly (overlapping subproblems). Caching results in a map turns an exponential recursion into a linear one, the idea behind top-down dynamic programming."
      : "As the classic example of recursion and of why naive recursion can be catastrophically slow: the number of calls grows like 1.6ⁿ because identical subproblems are solved over and over.",
    complexity: {
      time: memo ? { best: "O(n)", average: "O(n)", worst: "O(n)" } : { best: "O(2ⁿ)", average: "O(2ⁿ)", worst: "O(2ⁿ)" },
      space: "O(n)",
    },
    visualization: {
      type: "tree",
      config: {
        mode: "tree",
        legend: [
          { role: "active", label: "Running call", color: "active" },
          { role: "done", label: "Returned", color: "done" },
          ...(memo ? [{ role: "compare", label: "Answered from the memo", color: "compare" }] : []),
        ],
      },
    },
    inputEditor: "fields",
    pseudocode: memo
      ? [
          { id: "proc", text: "procedure fib(n)", indent: 0 },
          { id: "cached", text: "if n is in memo: return memo[n]", indent: 1 },
          { id: "base", text: "if n < 2: return n", indent: 1 },
          { id: "combine", text: "result ← fib(n − 1) + fib(n − 2)", indent: 1 },
          { id: "store", text: "memo[n] ← result", indent: 1 },
          { id: "return", text: "return result", indent: 1 },
        ]
      : [
          { id: "proc", text: "procedure fib(n)", indent: 0 },
          { id: "base", text: "if n < 2: return n", indent: 1 },
          { id: "combine", text: "return fib(n − 1) + fib(n − 2)", indent: 1 },
        ],
    metrics: [
      { key: "calls", label: "Calls", description: "Total calls to fib so far, including repeated ones." },
      ...(memo ? [{ key: "cacheHits", label: "Cache hits", description: "Calls answered straight from the memo table." }] : []),
      { key: "maxDepth", label: "Max call depth", description: "Deepest the call stack has been." },
    ],
    input: {
      defaultValue: { n: memo ? 8 : 5 },
      limits: { minLength: 0, maxLength: maxN },
      fields: [{ key: "n", kind: "int", label: `n (0 to ${maxN})`, placeholder: String(memo ? 8 : 5), help: `Whole number from 0 to ${maxN}, so the call tree stays readable.` }],
      examples: memo
        ? [{ label: "n = 4", build: () => ({ n: 4 }) }, { label: "n = 10", build: () => ({ n: 10 }) }]
        : [{ label: "n = 3", build: () => ({ n: 3 }) }, { label: "n = 6 (25 calls)", build: () => ({ n: 6 }) }],
      validate(raw) {
        if (!Number.isInteger(raw?.n) || raw.n < 0 || raw.n > maxN) {
          return { ok: false, errors: [`n must be a whole number from 0 to ${maxN}.`] };
        }
        return { ok: true, value: { n: raw.n } };
      },
    },
    describeInput: ({ n }) =>
      memo
        ? `Compute fib(${n}) recursively, but remember every result in a memo table so no value is computed twice.`
        : `Compute fib(${n}) with plain recursion. Every call spawns two more until the base cases fib(0) and fib(1) are reached.`,
    createInitialState: () => ({ tree: view(null, {}), visited: [], panels: panelsFor([], new Map()) }),

    run({ n }, tracer) {
      const nodes = {};
      const stack = [];
      const memoMap = new Map();
      let root = null;
      let nextId = 0;
      let maxDepth = 0;

      const call = (value, parentId, side) => {
        const id = `c${nextId}`;
        nextId += 1;
        nodes[id] = { id, label: `fib(${value})`, sub: "", left: null, right: null };
        if (parentId === null) root = id;
        else nodes[parentId][side] = id;
        stack.push({ id, n: value, depth: stack.length + 1 });
        maxDepth = Math.max(maxDepth, stack.length);
        tracer.count("calls");
        tracer.setMetric("maxDepth", maxDepth);
        tracer.emit({
          type: "call",
          line: "proc",
          explanation: `Call fib(${value})${parentId === null ? "" : ` (the ${side === "left" ? "fib(n − 1)" : "fib(n − 2)"} call of ${nodes[parentId].label})`}. It is pushed on the call stack (depth ${stack.length}).`,
          patch: { tree: view(root, nodes), panels: panelsFor(stack, memoMap) },
          focus: { current: id },
          variables: { n: value, depth: stack.length, calls: nextId },
        });

        let result;
        if (memo && memoMap.has(value)) {
          result = memoMap.get(value);
          nodes[id].tone = "compare";
          nodes[id].tag = "cached";
          tracer.count("cacheHits");
          tracer.emit({
            type: "cache-hit",
            line: "cached",
            explanation: `fib(${value}) is already in the memo table: return ${result} immediately, with no further calls.`,
            patch: { tree: view(root, nodes) },
            focus: { current: id, panel: { memo: { active: [`m${value}`], tone: "done" } } },
            variables: { n: value, result },
          });
        } else if (value < 2) {
          result = value;
          tracer.emit({
            type: "base-case",
            line: "base",
            explanation: `Base case: fib(${value}) = ${value}.`,
            focus: { current: id },
            variables: { n: value, result },
          });
        } else {
          const a = call(value - 1, id, "left");
          const b = call(value - 2, id, "right");
          result = a + b;
          if (memo) memoMap.set(value, result);
          tracer.emit({
            type: "combine",
            line: memo ? "store" : "combine",
            explanation: `Both calls returned: fib(${value}) = fib(${value - 1}) + fib(${value - 2}) = ${a} + ${b} = ${result}.${memo ? ` Store it in the memo table.` : ""}`,
            patch: { panels: panelsFor(stack, memoMap) },
            focus: { current: id, ...(memo ? { panel: { memo: { active: [`m${value}`], tone: "move" } } } : {}) },
            variables: { n: value, left: a, right: b, result },
          });
        }

        nodes[id].sub = `= ${result}`;
        if (nodes[id].tone !== "compare") nodes[id].tone = "done";
        stack.pop();
        tracer.emit({
          type: "return",
          line: memo ? "return" : "combine",
          explanation: `fib(${value}) returns ${result} and is popped from the stack.`,
          patch: { tree: view(root, nodes), panels: panelsFor(stack, memoMap) },
          focus: parentId === null ? {} : { current: parentId },
          variables: { returned: result, depth: stack.length },
        });
        return result;
      };

      const answer = call(n, null, null);
      tracer.emit({
        type: "complete",
        line: memo ? "return" : "combine",
        explanation: `Done: fib(${n}) = ${answer}, using ${nextId} call${nextId === 1 ? "" : "s"}${memo ? ` (plain recursion would need ${naiveCallCount(n)})` : ""}.`,
      });
      return { value: answer, calls: nextId };
    },
  };
}

export const fibonacciRecursion = createFibonacci({ memo: false });
export const fibonacciMemoization = createFibonacci({ memo: true });
