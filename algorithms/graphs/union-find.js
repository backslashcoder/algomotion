import { circlePositions } from "../shared/graph";
import { listPanel, rowPanel } from "../shared/panels";

const MAX_NODES = 8;
const MAX_UNIONS = 10;

export const parseCount = (n) => Array.from({ length: n }, (_, i) => String(i));

function view({ n, parent, rank, unions, components }) {
  const nodes = parseCount(n);
  const rootOf = (x) => {
    let cur = x;
    while (parent[cur] !== cur) cur = parent[cur];
    return cur;
  };
  return {
    graph: {
      nodes,
      edges: nodes.filter((id) => parent[Number(id)] !== Number(id)).map((id) => [id, String(parent[Number(id)])]),
      directed: true,
      start: null,
      positions: circlePositions(nodes),
    },
    // colour only sets with 2+ members (n ≤ 8 allows at most 4), indexed by order, so colours never collide
    groups: (() => {
      const size = new Map();
      nodes.forEach((id) => size.set(rootOf(Number(id)), (size.get(rootOf(Number(id))) ?? 0) + 1));
      const colored = [...size].filter(([, count]) => count > 1).map(([root]) => root).sort((a, b) => a - b);
      return Object.fromEntries(
        nodes.filter((id) => colored.includes(rootOf(Number(id)))).map((id) => [id, colored.indexOf(rootOf(Number(id)))]),
      );
    })(),
    labels: Object.fromEntries(nodes.map((id) => [id, parent[Number(id)] === Number(id) ? `root · rank ${rank[Number(id)]}` : ""])),
    status: Object.fromEntries(nodes.map((id) => [id, "unvisited"])),
    panels: [
      rowPanel("parent", "parent[ ] (a root points to itself)", parent.map((p, i) => ({ id: `p${i}`, label: String(p), tone: p === i ? "done" : undefined })), { wide: true }),
      rowPanel("rank", "rank[ ] (upper bound on tree height)", rank.map((r, i) => ({ id: `r${i}`, label: String(r) }))),
      listPanel("components", `Sets: ${components}`, unions.map((u, i) => ({ id: `u${i}`, label: u, tone: "done" })), { empty: "no unions yet" }),
    ],
  };
}

export const unionFind = {
  id: "union-find",
  slug: "union-find",
  name: "Union-Find (Disjoint Sets)",
  category: "graphs",
  technique: "union-find",
  difficulty: "advanced",
  keywords: ["union find", "disjoint set", "dsu", "path compression", "union by rank", "connected components", "kruskal"],
  shortDescription:
    "Tracks which items are connected in near-constant time, merging sets with union by rank and flattening paths with path compression.",
  problem:
    "Maintain a collection of disjoint sets that supports merging two sets (union) and asking which set an element belongs to (find).",
  whenToUse:
    "Connected components, cycle detection while building a graph, Kruskal's minimum spanning tree, grouping equivalent items. With path compression and union by rank each operation is effectively constant time (inverse Ackermann).",
  complexity: {
    time: { best: "O(1)", average: "O(α(n)) amortised", worst: "O(log n)" },
    space: "O(n)",
  },
  visualization: {
    type: "graph",
    config: {
      strips: false,
      legend: [
        { role: "set", label: "Colour = set (the root's colour)", color: "compare" },
        { role: "current", label: "Node being followed", color: "active" },
      ],
    },
  },
  inputEditor: "fields",
  pseudocode: [
    { id: "proc", text: "procedure union(a, b)", indent: 0 },
    { id: "find", text: "ra ← find(a); rb ← find(b)", indent: 1 },
    { id: "same", text: "if ra = rb: already in the same set", indent: 1 },
    { id: "link", text: "attach the root with the smaller rank under the other", indent: 1 },
    { id: "rank", text: "if ranks are equal: rank[new root] ← rank + 1", indent: 2 },
    { id: "compress", text: "find(x): point every node on the path straight at the root", indent: 0 },
  ],
  metrics: [
    { key: "unions", label: "Successful unions", description: "Merges of two different sets." },
    { key: "finds", label: "Finds", description: "Root lookups performed." },
    { key: "compressions", label: "Path compressions", description: "Pointers redirected straight to the root." },
    { key: "sets", label: "Sets remaining", description: "Disjoint sets right now." },
  ],
  input: {
    defaultValue: { n: 8, unions: [[0, 1], [2, 3], [0, 2], [4, 5], [6, 7], [4, 6], [0, 4]] },
    limits: { minLength: 3, maxLength: MAX_NODES },
    fields: [
      { key: "n", kind: "int", label: `Number of elements (3 to ${MAX_NODES})`, placeholder: "8" },
      { key: "unions", kind: "int-pairs", label: "Unions to perform, in order", placeholder: "[0,1] [2,3] [0,2]", help: `Up to ${MAX_UNIONS} pairs of element numbers from 0.` },
    ],
    examples: [
      { label: "Chain (compression)", build: () => ({ n: 6, unions: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] }) },
      { label: "Two groups", build: () => ({ n: 6, unions: [[0, 1], [1, 2], [3, 4], [4, 5]] }) },
      { label: "Redundant union", build: () => ({ n: 4, unions: [[0, 1], [1, 2], [0, 2], [2, 3]] }) },
    ],
    validate(raw) {
      const errors = [];
      const { n, unions } = raw ?? {};
      if (!Number.isInteger(n) || n < 3 || n > MAX_NODES) errors.push(`The number of elements must be a whole number from 3 to ${MAX_NODES}.`);
      if (!Array.isArray(unions) || unions.length < 1) errors.push("Give at least one union.");
      else if (unions.length > MAX_UNIONS) errors.push(`Use at most ${MAX_UNIONS} unions.`);
      else if (Number.isInteger(n) && unions.some(([a, b]) => !Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a >= n || b >= n)) {
        errors.push(`Every element must be a number from 0 to ${n - 1}.`);
      }
      return errors.length ? { ok: false, errors } : { ok: true, value: { n, unions: unions.map(([a, b]) => [a, b]) } };
    },
  },
  describeInput: ({ n, unions }) =>
    `${n} elements start as ${n} separate sets. Perform ${unions.length} union${unions.length === 1 ? "" : "s"}: ${unions.map(([a, b]) => `${a}+${b}`).join(", ")}. Each element points to its parent; a root points to itself.`,
  createInitialState: ({ n }) =>
    view({ n, parent: Array.from({ length: n }, (_, i) => i), rank: new Array(n).fill(0), unions: [], components: n }),

  run({ n, unions }, tracer) {
    const parent = Array.from({ length: n }, (_, i) => i);
    const rank = new Array(n).fill(0);
    const log = [];
    let components = n;
    tracer.setMetric("sets", components);
    const snapshot = () => view({ n, parent, rank, unions: log, components });

    const find = (x) => {
      tracer.count("finds");
      const path = [x];
      let root = x;
      while (parent[root] !== root) {
        root = parent[root];
        path.push(root);
      }
      tracer.emit({
        type: "find",
        line: "find",
        explanation:
          path.length === 1
            ? `find(${x}): ${x} points to itself, so it is a root.`
            : `find(${x}): follow the parent pointers ${path.join(" → ")}. The root is ${root}.`,
        focus: { current: String(x), path: path.map(String) },
        variables: { x, root, "path length": path.length - 1 },
      });
      const toCompress = path.slice(0, -1).filter((node) => parent[node] !== root);
      if (toCompress.length > 0) {
        for (const node of toCompress) parent[node] = root;
        tracer.count("compressions", toCompress.length);
        tracer.emit({
          type: "compress",
          line: "compress",
          explanation: `Path compression: point ${toCompress.join(", ")} straight at the root ${root}, so future finds on these elements take one step.`,
          patch: snapshot(),
          focus: { current: String(root) },
          variables: { compressed: toCompress.join(", ") },
        });
      }
      return root;
    };

    for (const [a, b] of unions) {
      tracer.emit({
        type: "union-start",
        line: "proc",
        explanation: `union(${a}, ${b}): find the root of each element's set.`,
        focus: {},
        variables: { a, b },
      });
      const ra = find(a);
      const rb = find(b);
      if (ra === rb) {
        log.push(`${a}+${b} (same set)`);
        tracer.emit({
          type: "same-set",
          line: "same",
          explanation: `${a} and ${b} have the same root ${ra}: they are already in the same set, so nothing changes. (In Kruskal's algorithm this edge would form a cycle.)`,
          patch: snapshot(),
          focus: { current: String(ra) },
          variables: { root: ra },
        });
        continue;
      }
      let child = rb;
      let top = ra;
      if (rank[ra] < rank[rb]) [child, top] = [ra, rb];
      parent[child] = top;
      components -= 1;
      tracer.count("unions");
      tracer.setMetric("sets", components);
      const tie = rank[ra] === rank[rb];
      if (tie) rank[top] += 1;
      log.push(`${a}+${b}`);
      tracer.emit({
        type: "link",
        line: tie ? "rank" : "link",
        explanation: tie
          ? `Both roots have rank ${rank[top] - 1}. Attach root ${child} under root ${top} and raise ${top}'s rank to ${rank[top]}. ${components} set${components === 1 ? "" : "s"} remain.`
          : `Root ${top} has the larger rank (${rank[top]} vs ${rank[child]}), so attach root ${child} under it. The shorter tree goes below the taller one, keeping trees shallow. ${components} set${components === 1 ? "" : "s"} remain.`,
        patch: snapshot(),
        focus: { current: String(top), examining: [String(child), String(top)] },
        variables: { child, newRoot: top, sets: components },
      });
    }

    const sets = new Map();
    for (let i = 0; i < n; i += 1) {
      let root = i;
      while (parent[root] !== root) root = parent[root];
      sets.set(root, [...(sets.get(root) ?? []), i]);
    }
    const groupsList = [...sets.values()];
    tracer.emit({
      type: "complete",
      line: "link",
      explanation: `Done: ${groupsList.length} set${groupsList.length === 1 ? "" : "s"}: ${groupsList.map((g) => `{${g.join(", ")}}`).join(" ")}.`,
      patch: snapshot(),
    });
    return { sets: groupsList, parent: [...parent] };
  },
};
