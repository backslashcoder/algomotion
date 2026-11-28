"use client";

import { useMemo } from "react";
import { computeGraphLayout } from "./layout";
import { VizLegend } from "../shared/legend";
import { StructurePanels } from "../shared/panels";
import { cn } from "@/lib/utils";

/**
 * Graph renderer
 * --------------
 * state.graph  = { nodes: [id], edges: [[a, b] | [a, b, weight]], directed, weighted?, start?, positions? }
 * state.status = { [id]: "unvisited" | "queued" | "current" | "visited" }
 * Optional: state.labels { id: text } (shown under a node), state.dist, state.treeEdges [[from, to]],
 *           state.groups { id: groupIndex } (component colours), state.queue / state.order (BFS strips),
 *           state.panels (stack, priority queue, lists…)
 * focus: { current, examining: [u, v], discovering }
 * config: { legend?, strips?: boolean (default true when state.queue exists) }
 */

const WIDTH = 620;
const HEIGHT = 400;
const R = 24;

const NODE_LEGEND = [
  { role: "unvisited", label: "Unvisited", color: null },
  { role: "queued", label: "Discovered (in queue)", color: "compare", dashed: true },
  { role: "current", label: "Current", color: "active" },
  { role: "visited", label: "Visited", color: "done" },
];

const GROUP_COLORS = ["compare", "select", "move", "done", "active", "error"];

function nodeStyle(status, group) {
  if (group !== undefined && status !== "current") {
    const color = `var(--viz-${GROUP_COLORS[group % GROUP_COLORS.length]})`;
    return { fill: `color-mix(in oklch, ${color} 38%, var(--surface))`, stroke: color, width: 3 };
  }
  switch (status) {
    case "queued":
      return { fill: "color-mix(in oklch, var(--viz-compare) 30%, var(--surface))", stroke: "var(--viz-compare)", width: 3, dash: "5 3" };
    case "current":
      return { fill: "color-mix(in oklch, var(--viz-active) 40%, var(--surface))", stroke: "var(--viz-active)", width: 4 };
    case "visited":
      return { fill: "color-mix(in oklch, var(--viz-done) 45%, var(--surface))", stroke: "var(--viz-done)", width: 3 };
    default:
      return { fill: "var(--viz-default)", stroke: "var(--viz-default-stroke)", width: 1.5 };
  }
}

/** Shorten a segment so it ends at the circle's edge. */
function trim(from, to, gap) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: to.x - (dx / len) * gap, y: to.y - (dy / len) * gap };
}

export function GraphRenderer({ frame, config = {}, transitionMs = 300 }) {
  const { state, step } = frame;
  const focus = step.focus ?? {};
  const { graph } = state;
  const status = state.status ?? {};
  const treeEdges = state.treeEdges ?? [];
  const dist = state.dist ?? {};
  const labels = state.labels ?? {};
  const groups = state.groups ?? {};
  const queue = state.queue;
  const order = state.order;
  const showStrips = config.strips ?? Array.isArray(queue);

  const positions = useMemo(
    () => computeGraphLayout(graph, { width: WIDTH, height: HEIGHT }),
    [graph],
  );

  const isTreeEdge = (a, b) =>
    treeEdges.some(([x, y]) => (x === a && y === b) || (!graph.directed && x === b && y === a));
  const examining = focus.examining;
  const isExamining = (a, b) =>
    examining &&
    ((examining[0] === a && examining[1] === b) ||
      (!graph.directed && examining[0] === b && examining[1] === a));

  const transition = { transitionDuration: `${transitionMs}ms` };
  const visitedIds = Object.keys(status).filter((id) => status[id] === "visited");
  const summary = showStrips
    ? `Graph with ${graph.nodes.length} nodes and ${graph.edges.length} edges. Visited: ${(order ?? []).join(", ") || "none"}. Queue: ${(queue ?? []).join(", ") || "empty"}.`
    : `Graph with ${graph.nodes.length} nodes and ${graph.edges.length} ${graph.directed ? "directed " : ""}edges.${visitedIds.length ? ` Finished: ${visitedIds.join(", ")}.` : ""}${focus.current ? ` Current node: ${focus.current}.` : ""}`;

  return (
    <div className="flex w-full flex-col gap-3">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full" role="img" aria-label={summary}>
        <defs>
          {["default", "tree", "active"].map((kind) => (
            <marker
              key={kind}
              id={`arrow-${kind}`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path
                d="M0 0 L10 5 L0 10 Z"
                fill={kind === "tree" ? "var(--viz-done)" : kind === "active" ? "var(--viz-active)" : "var(--viz-default-stroke)"}
              />
            </marker>
          ))}
        </defs>

        {graph.edges.map((edge) => {
          const [a, b, weight] = edge;
          // tree edges are drawn parent → child so the line "grows" in the direction of discovery
          const treePair = treeEdges.find(
            ([x, y]) => (x === a && y === b) || (!graph.directed && x === b && y === a),
          );
          const from = treePair ? treePair[0] : a;
          const to = treePair ? treePair[1] : b;
          const pa = positions[from];
          const pb = positions[to];
          const kind = isExamining(a, b) ? "active" : isTreeEdge(a, b) ? "tree" : "default";
          const end = graph.directed ? trim(pa, pb, R + 3) : pb;
          const tree = kind === "tree";
          const active = kind === "active";
          const mid = { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 };
          const len = Math.hypot(pb.x - pa.x, pb.y - pa.y) || 1;
          const labelPos = { x: mid.x - ((pb.y - pa.y) / len) * 13, y: mid.y + ((pb.x - pa.x) / len) * 13 };
          return (
            <g key={`${a}-${b}-${kind}`}>
              <line
                // re-mount when the edge changes role so its entrance animation plays
                x1={pa.x}
                y1={pa.y}
                x2={end.x}
                y2={end.y}
                pathLength={tree ? 1 : undefined}
                className={cn(tree && "viz-draw", active && "viz-march")}
                stroke={active ? "var(--viz-active)" : tree ? "var(--viz-done)" : "var(--viz-default-stroke)"}
                strokeWidth={kind === "default" ? 2 : 4}
                strokeDasharray={active ? "8 5" : undefined}
                strokeLinecap="round"
                style={tree ? { animationDuration: `${Math.max(transitionMs, 1) * 1.4}ms` } : undefined}
                markerEnd={graph.directed ? `url(#arrow-${kind})` : undefined}
              />
              {graph.weighted && weight !== undefined && (
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dy="0.35em"
                  fontSize={13}
                  fontWeight={700}
                  fill={active ? "var(--viz-active)" : "var(--viz-label)"}
                  stroke="var(--surface)"
                  strokeWidth={4}
                  paintOrder="stroke"
                  className="font-mono"
                >
                  {weight}
                </text>
              )}
            </g>
          );
        })}

        {graph.nodes.map((id, index) => {
          const { x, y } = positions[id];
          const current = focus.current === id;
          const st = nodeStyle(current ? "current" : status[id], groups[id]);
          const isStart = graph.start === id;
          const caption = labels[id] ?? (dist[id] !== undefined ? `d=${dist[id]}` : null);
          return (
            <g key={id} transform={`translate(${x}, ${y})`} data-node={id}>
              {current && (
                <circle
                  r={R + 6}
                  fill="none"
                  stroke="var(--viz-active)"
                  strokeWidth={3}
                  className="viz-ring"
                />
              )}
              {/* re-mounted when the node's status changes, so it pops into its new state */}
              <g
                key={`${current ? "current" : status[id]}-${groups[id] ?? ""}`}
                className="viz-pop"
                style={{ animationDelay: step.type === "init" ? `${index * 45}ms` : undefined }}
              >
                <circle
                  r={R}
                  fill={st.fill}
                  stroke={st.stroke}
                  strokeWidth={st.width}
                  strokeDasharray={st.dash}
                />
              </g>
              <text
                textAnchor="middle"
                dy="0.35em"
                fontSize={16}
                fontWeight={700}
                fill="var(--viz-label)"
                className="font-mono"
              >
                {id}
              </text>
              {status[id] === "visited" && !current && groups[id] === undefined && (
                <g transform={`translate(${R * 0.7}, ${-R * 0.7})`} aria-hidden="true">
                  <circle r={9} fill="var(--viz-done)" />
                  <path d="M-4 0 L-1 3 L4 -3" fill="none" stroke="var(--background)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                </g>
              )}
              {isStart && (
                <text y={-R - 8} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--muted-foreground)">
                  start
                </text>
              )}
              {caption !== null && (
                <text y={R + 16} textAnchor="middle" fontSize={12} fill="var(--muted-foreground)" className="font-mono">
                  {caption}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {showStrips && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Strip label="Queue" hint="front → back" items={queue ?? []} empty="empty" tone="compare" />
          <Strip label="Traversal order" items={order ?? []} empty="nothing visited yet" tone="done" arrows />
        </div>
      )}

      <StructurePanels panels={state.panels} focus={focus} />
      <VizLegend items={config.legend ?? NODE_LEGEND} />
    </div>
  );
}

function Strip({ label, hint, items, empty, tone, arrows }) {
  return (
    <div className="rounded-lg border bg-surface-2/60 px-3 py-2">
      <div className="mb-1.5 flex items-baseline justify-between text-xs">
        <span className="font-medium text-foreground">{label}</span>
        {hint && <span className="text-muted-foreground">{hint}</span>}
      </div>
      <ol className="flex min-h-8 flex-wrap items-center gap-1.5" aria-label={label}>
        {items.length === 0 && <li className="text-xs text-muted-foreground">{empty}</li>}
        {items.map((id, i) => (
          <li key={id} className="viz-pop flex items-center gap-1.5">
            <span
              className="inline-flex size-8 items-center justify-center rounded-md border-2 font-mono text-sm font-semibold"
              style={{
                borderColor: `var(--viz-${tone})`,
                background: `color-mix(in oklch, var(--viz-${tone}) 25%, transparent)`,
              }}
            >
              {id}
            </span>
            {arrows && i < items.length - 1 && (
              <span aria-hidden="true" className="text-muted-foreground">→</span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
