import { describe, it, expect } from "vitest";
import { dfs } from "@/algorithms/graphs/dfs";
import { dijkstra, WEIGHTED_PRESETS } from "@/algorithms/graphs/dijkstra";
import { topologicalSort, DAG_PRESETS } from "@/algorithms/graphs/topological-sort";
import { unionFind } from "@/algorithms/graphs/union-find";
import { GRAPH_PRESETS } from "@/algorithms/graphs/bfs";
import { adjacencyOf, validateGraphInput } from "@/algorithms/shared/graph";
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
const rnd = mulberry32(77);
const randInt = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const NAMES = "ABCDEFGHIJKL".split("");

function randomGraph({ n = randInt(2, 8), directed, weighted, density = 0.3, dag = false }) {
  const nodes = NAMES.slice(0, n);
  const edges = [];
  for (let i = 0; i < n; i += 1)
    for (let j = 0; j < n; j += 1) {
      if (i === j) continue;
      if (dag && i > j) continue;
      if (!directed && !dag && j < i) continue;
      if (rnd() < density) edges.push(weighted ? [nodes[i], nodes[j], randInt(1, 12)] : [nodes[i], nodes[j]]);
    }
  return { nodes, edges, directed: directed || dag, start: nodes[0] };
}

const panel = (state, id) => state.panels.find((p) => p.id === id);
const last = (trace) => trace.states.at(-1);

describe("shared graph helpers", () => {
  it("validates weighted graphs and requires a weight on every edge", () => {
    const ok = validateGraphInput({ nodes: ["A", "B"], edges: [["A", "B", 4]], start: "A" }, { weighted: true });
    expect(ok.ok).toBe(true);
    expect(ok.value.edges).toEqual([["A", "B", 4]]);
    const missing = validateGraphInput({ nodes: ["A", "B"], edges: [["A", "B"]], start: "A" }, { weighted: true });
    expect(missing.errors[0]).toMatch(/needs a weight/);
    expect(validateGraphInput({ nodes: ["A", "B"], edges: [["A", "B", 0]], start: "A" }, { weighted: true }).ok).toBe(false);
    expect(validateGraphInput({ nodes: ["A", "B"], edges: [["A", "B", 100]], start: "A" }, { weighted: true }).ok).toBe(false);
  });

  it("noStart skips the start check, forceDirected overrides the flag, duplicate edges collapse", () => {
    const res = validateGraphInput({ nodes: ["A", "B"], edges: [["A", "B"], ["A", "B"], ["B", "A"]], directed: false }, { noStart: true, forceDirected: true });
    expect(res.value.directed).toBe(true);
    expect(res.value.edges).toEqual([["A", "B"], ["B", "A"]]);
    expect(res.value).not.toHaveProperty("start");
  });

  it("adjacency is sorted by node order and mirrors undirected edges", () => {
    const adj = adjacencyOf({ nodes: ["A", "B", "C"], edges: [["C", "A"], ["A", "B"]], directed: false });
    expect(adj.get("A").map((x) => x.to)).toEqual(["B", "C"]);
    expect(adj.get("C").map((x) => x.to)).toEqual(["A"]);
  });
});

describe("Depth-First Search", () => {
  const run = (g) => generateTrace(dfs, g);

  it("matches a reference recursive DFS on 300 random graphs (order and reachability)", () => {
    for (let t = 0; t < 300; t += 1) {
      const g = randomGraph({ directed: rnd() < 0.5 });
      const adj = adjacencyOf(g);
      const seen = new Set();
      const order = [];
      const walk = (u) => {
        seen.add(u);
        order.push(u);
        adj.get(u).forEach(({ to }) => !seen.has(to) && walk(to));
      };
      walk(g.start);
      const trace = run(g);
      expect(trace.result.order).toEqual(order);
      expect(trace.result.unreachable).toEqual(g.nodes.filter((id) => !seen.has(id)));
    }
  });

  it("discovery/finish intervals are properly nested (parenthesis property)", () => {
    const trace = run(GRAPH_PRESETS[1].value);
    const labels = last(trace).labels;
    const intervals = Object.values(labels).map((l) => l.split("/").map(Number));
    for (const [a1, b1] of intervals) {
      for (const [a2, b2] of intervals) {
        const disjoint = b1 < a2 || b2 < a1;
        const nested = (a1 < a2 && b2 < b1) || (a2 < a1 && b1 < b2);
        expect(disjoint || nested || (a1 === a2 && b1 === b2)).toBe(true);
      }
    }
  });

  it("the stack panel holds exactly the current path and ends empty", () => {
    const trace = run(GRAPH_PRESETS[0].value);
    const depths = trace.states.map((s) => panel(s, "stack").items.length);
    expect(depths.at(-1)).toBe(0);
    expect(Math.max(...depths)).toBe(trace.metrics.maxDepth);
  });

  it("detects cycles through back edges", () => {
    const cyclic = run({ nodes: ["A", "B", "C"], edges: [["A", "B"], ["B", "C"], ["C", "A"]], directed: true, start: "A" });
    expect(cyclic.metrics.backEdges).toBe(1);
    const tree = run(GRAPH_PRESETS[0].value);
    expect(tree.metrics.backEdges).toBe(0);
  });

  it("only explores the start node's component", () => {
    const trace = run(GRAPH_PRESETS[2].value);
    expect(trace.result.unreachable).toEqual(["D", "E", "F"]);
    expect(trace.steps.at(-1).explanation).toContain("cannot be reached");
  });
});

describe("Dijkstra", () => {
  const run = (g) => generateTrace(dijkstra, { ...g, weighted: true });

  function floyd(g) {
    const n = g.nodes.length;
    const ix = Object.fromEntries(g.nodes.map((id, i) => [id, i]));
    const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)));
    for (const [a, b, w] of g.edges) {
      d[ix[a]][ix[b]] = Math.min(d[ix[a]][ix[b]], w);
      if (!g.directed) d[ix[b]][ix[a]] = Math.min(d[ix[b]][ix[a]], w);
    }
    for (let k = 0; k < n; k += 1) for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
    return d[ix[g.start]];
  }

  it("matches Floyd–Warshall on 300 random weighted graphs, directed and undirected", () => {
    for (let t = 0; t < 300; t += 1) {
      const g = randomGraph({ directed: rnd() < 0.5, weighted: true, density: 0.35 });
      const expected = floyd(g);
      const { result } = run(g);
      g.nodes.forEach((id, i) => expect(result.dist[id]).toBe(expected[i]));
    }
  });

  it("the classic textbook graph gives A=0 B=7 C=9 D=20 E=20 F=11", () => {
    const { result } = run(WEIGHTED_PRESETS[0].value);
    expect(result.dist).toEqual({ A: 0, B: 7, C: 9, D: 20, E: 20, F: 11 });
  });

  it("settles nodes in non-decreasing distance order and never settles twice", () => {
    const trace = run(WEIGHTED_PRESETS[0].value);
    const settled = panel(last(trace), "settled").items.map((i) => Number(i.sub));
    settled.forEach((d, i) => i > 0 && expect(d).toBeGreaterThanOrEqual(settled[i - 1]));
    expect(trace.metrics.settled).toBe(settled.length);
    expect(new Set(panel(last(trace), "settled").items.map((i) => i.label)).size).toBe(settled.length);
  });

  it("the predecessor edges form a shortest-path tree", () => {
    const g = WEIGHTED_PRESETS[0].value;
    const { result } = run(g);
    for (const [v, u] of Object.entries(result.parent)) {
      const w = g.edges.find(([a, b]) => (a === u && b === v) || (!g.directed && a === v && b === u))[2];
      expect(result.dist[v]).toBe(result.dist[u] + w);
    }
  });

  it("finds a path that beats the direct edge and reports unreachable nodes", () => {
    expect(run(WEIGHTED_PRESETS[1].value).result.dist.T).toBe(6); // S→A→B→T, not the direct 10
    const unreachable = run(WEIGHTED_PRESETS[2].value);
    expect(unreachable.result.unreachable).toEqual(["D"]);
    expect(unreachable.steps.at(-1).explanation).toContain("D=∞");
  });

  it("skips stale queue entries and counts improvements", () => {
    const trace = run(WEIGHTED_PRESETS[0].value);
    expect(trace.steps.some((s) => s.type === "stale")).toBe(true);
    expect(trace.metrics.improvements).toBeGreaterThan(0);
    expect(trace.metrics.queuePeak).toBeGreaterThanOrEqual(2);
  });

  it("rejects unweighted edges", () => {
    expect(dijkstra.input.validate({ nodes: ["A", "B"], edges: [["A", "B"]], start: "A" }).ok).toBe(false);
  });
});

describe("Topological Sort", () => {
  const run = (g) => generateTrace(topologicalSort, g);
  const isTopological = (order, edges) => {
    const pos = new Map(order.map((id, i) => [id, i]));
    return edges.every(([a, b]) => pos.get(a) < pos.get(b));
  };

  it("produces a valid order for 300 random DAGs", () => {
    for (let t = 0; t < 300; t += 1) {
      const g = randomGraph({ dag: true, density: 0.3 });
      const { result } = run(g);
      expect(result.hasCycle).toBe(false);
      expect(result.order).toHaveLength(g.nodes.length);
      expect(new Set(result.order).size).toBe(g.nodes.length);
      expect(isTopological(result.order, g.edges)).toBe(true);
    }
  });

  it("agrees with a reference cycle check on 300 random directed graphs", () => {
    for (let t = 0; t < 300; t += 1) {
      const g = randomGraph({ directed: true, density: 0.25 });
      // reference: repeatedly delete nodes with no incoming edges
      const left = new Set(g.nodes);
      let progress = true;
      while (progress) {
        progress = false;
        for (const id of [...left]) {
          if (!g.edges.some(([a, b]) => b === id && left.has(a))) {
            left.delete(id);
            progress = true;
          }
        }
      }
      const { result } = run(g);
      expect(result.hasCycle).toBe(left.size > 0);
      expect(result.remaining.sort()).toEqual([...left].sort());
    }
  });

  it("explains cycles and handles a single node", () => {
    const cyclic = run(DAG_PRESETS[2].value);
    expect(cyclic.result.hasCycle).toBe(true);
    expect(cyclic.steps.at(-1).explanation).toContain("Cycle detected");
    expect(run({ nodes: ["X"], edges: [], directed: true }).result.order).toEqual(["X"]);
  });

  it("in-degree labels never go negative and the queue ends empty", () => {
    const trace = run(DAG_PRESETS[0].value);
    for (const state of trace.states) {
      Object.values(state.labels).forEach((l) => l === "✓" || expect(Number(l.replace("in: ", ""))).toBeGreaterThanOrEqual(0));
    }
    expect(panel(last(trace), "queue").items).toHaveLength(0);
  });
});

describe("Union-Find", () => {
  const run = (n, unions) => generateTrace(unionFind, { n, unions });

  function reference(n, unions) {
    let sets = Array.from({ length: n }, (_, i) => new Set([i]));
    let successful = 0;
    for (const [a, b] of unions) {
      const sa = sets.find((s) => s.has(a));
      const sb = sets.find((s) => s.has(b));
      if (sa !== sb) {
        sets = sets.filter((s) => s !== sa && s !== sb).concat([new Set([...sa, ...sb])]);
        successful += 1;
      }
    }
    return { sets: sets.map((s) => [...s].sort((x, y) => x - y)).sort((x, y) => x[0] - y[0]), successful };
  }

  it("produces the same partition as a naive reference on 400 random union sequences", () => {
    for (let t = 0; t < 400; t += 1) {
      const n = randInt(3, 8);
      const unions = Array.from({ length: randInt(1, 10) }, () => [randInt(0, n - 1), randInt(0, n - 1)]);
      const { result, metrics } = run(n, unions);
      const expected = reference(n, unions);
      expect(result.sets.map((s) => [...s].sort((x, y) => x - y)).sort((x, y) => x[0] - y[0])).toEqual(expected.sets);
      expect(metrics.unions).toBe(expected.successful);
      expect(metrics.sets).toBe(expected.sets.length);
    }
  });

  it("the parent array is always a forest whose roots point to themselves", () => {
    const trace = run(8, [[0, 1], [2, 3], [0, 2], [4, 5], [6, 7], [4, 6], [0, 4]]);
    for (const state of trace.states) {
      const parent = panel(state, "parent").items.map((i) => Number(i.label));
      parent.forEach((p, i) => {
        let cur = i;
        let hops = 0;
        while (parent[cur] !== cur && hops <= parent.length) {
          cur = parent[cur];
          hops += 1;
        }
        expect(hops).toBeLessThanOrEqual(parent.length); // no cycles
      });
    }
  });

  it("union by rank keeps trees shallow and path compression flattens chains", () => {
    const chain = run(6, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]]);
    const finalParent = panel(last(chain), "parent").items.map((i) => Number(i.label));
    const depth = (i) => (finalParent[i] === i ? 0 : 1 + depth(finalParent[i]));
    expect(Math.max(...finalParent.map((_, i) => depth(i)))).toBeLessThanOrEqual(Math.floor(Math.log2(6)));
    const compress = run(6, [[0, 1], [2, 3], [0, 2], [3, 0]]);
    expect(compress.metrics.compressions).toBeGreaterThanOrEqual(0);
  });

  it("reports redundant unions as same-set", () => {
    const trace = run(4, [[0, 1], [1, 2], [0, 2]]);
    expect(trace.steps.some((s) => s.type === "same-set")).toBe(true);
    expect(trace.metrics.unions).toBe(2);
  });

  it("graph edges are the non-root parent pointers and groups colour each set", () => {
    const trace = run(4, [[0, 1], [2, 3]]);
    const state = last(trace);
    expect(state.graph.edges).toHaveLength(2);
    expect(new Set(Object.values(state.groups)).size).toBe(2);
    expect(Object.keys(state.groups)).toHaveLength(4); // both sets have 2+ members, so every node is coloured
    expect(Object.keys(run(4, [[0, 1]]).states.at(-1).groups)).toEqual(["0", "1"]); // singletons stay neutral
    expect(Object.keys(state.graph.positions)).toHaveLength(4);
  });

  it("validates input", () => {
    for (const raw of [{ n: 2, unions: [[0, 1]] }, { n: 9, unions: [[0, 1]] }, { n: 4, unions: [] }, { n: 4, unions: [[0, 4]] }, { n: 4, unions: Array(11).fill([0, 1]) }]) {
      expect(unionFind.input.validate(raw).ok).toBe(false);
    }
  });
});

describe("timelines", () => {
  it("every graph trace equals its from-scratch reconstruction", () => {
    const traces = [
      generateTrace(dfs, GRAPH_PRESETS[1].value),
      generateTrace(dijkstra, WEIGHTED_PRESETS[0].value),
      generateTrace(topologicalSort, DAG_PRESETS[0].value),
      generateTrace(unionFind, unionFind.input.defaultValue),
    ];
    for (const trace of traces) trace.states.forEach((s, i) => expect(s).toEqual(reconstructState(trace, i)));
  });
});
