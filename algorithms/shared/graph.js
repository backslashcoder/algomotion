/** Shared helpers for the graph algorithms (validation, adjacency, example graphs). */

export const LIMITS = Object.freeze({ maxNodes: 12, maxEdges: 30, maxWeight: 99 });

const NODE_PATTERN = /^[A-Za-z0-9_]{1,3}$/;

/**
 * Validate `{ nodes, edges, directed, start }`.
 * options: { weighted, forceDirected, noStart }. Returns `{ ok, value }` or `{ ok: false, errors }`.
 */
export function validateGraphInput(raw, { weighted = false, forceDirected = false, noStart = false } = {}) {
  const errors = [];
  const nodes = raw?.nodes;
  if (!Array.isArray(nodes) || nodes.length === 0) return { ok: false, errors: ["Add at least one node."] };
  if (nodes.length > LIMITS.maxNodes) errors.push(`Use at most ${LIMITS.maxNodes} nodes (you entered ${nodes.length}).`);
  if (nodes.some((n) => typeof n !== "string" || !NODE_PATTERN.test(n))) errors.push("Node names must be 1–3 letters or digits.");
  if (new Set(nodes).size !== nodes.length) errors.push("Node names must be unique.");
  const known = new Set(nodes);
  const edges = Array.isArray(raw.edges) ? raw.edges : [];
  if (edges.length > LIMITS.maxEdges) errors.push(`Use at most ${LIMITS.maxEdges} edges.`);
  for (const edge of edges) {
    const [a, b, w] = edge ?? [];
    if (!known.has(a) || !known.has(b)) {
      errors.push(`Edge ${a}-${b} uses a node that is not in the node list.`);
      break;
    }
    if (a === b) {
      errors.push(`Edge ${a}-${b} connects a node to itself, which is not needed here.`);
      break;
    }
    if (weighted && !(Number.isInteger(w) && w >= 1 && w <= LIMITS.maxWeight)) {
      errors.push(`Every edge needs a weight from 1 to ${LIMITS.maxWeight}, like ${a}-${b}:4 (this edge has ${w === undefined ? "none" : w}).`);
      break;
    }
  }
  if (!noStart && !known.has(raw.start)) errors.push(`Start node "${raw.start}" is not in the node list.`);
  if (errors.length) return { ok: false, errors };

  const directed = forceDirected ? true : Boolean(raw.directed);
  const seen = new Set();
  const unique = [];
  for (const [a, b, w] of edges) {
    const key = directed ? `${a}>${b}` : [a, b].sort().join("-");
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(weighted ? [a, b, w] : [a, b]);
  }
  return {
    ok: true,
    value: {
      nodes: [...nodes],
      edges: unique,
      directed,
      weighted,
      ...(noStart ? {} : { start: raw.start }),
      ...(raw.positions ? { positions: raw.positions } : {}),
    },
  };
}

/** Map node → outgoing neighbours `{ to, weight }`, sorted by node order (deterministic traversals). */
export function adjacencyOf({ nodes, edges, directed }) {
  const index = new Map(nodes.map((id, i) => [id, i]));
  const adjacency = new Map(nodes.map((id) => [id, []]));
  for (const [a, b, weight = 1] of edges) {
    adjacency.get(a).push({ to: b, weight });
    if (!directed) adjacency.get(b).push({ to: a, weight });
  }
  for (const list of adjacency.values()) list.sort((x, y) => index.get(x.to) - index.get(y.to));
  return adjacency;
}

export const statusMap = (nodes, value = "unvisited") => Object.fromEntries(nodes.map((id) => [id, value]));

/** Nodes laid out on a circle, as unit-square positions. */
export function circlePositions(nodes) {
  return Object.fromEntries(
    nodes.map((id, i) => {
      const angle = (2 * Math.PI * i) / nodes.length - Math.PI / 2;
      return [id, { x: 0.5 + 0.4 * Math.cos(angle), y: 0.5 + 0.4 * Math.sin(angle) }];
    }),
  );
}
