"use client";

import { useMemo } from "react";
import { ArrayRenderer } from "../array/array-renderer";
import { resolveRoles } from "../array/roles";
import { StructurePanels } from "../shared/panels";
import { VizLegend } from "../shared/legend";
import { LEVEL_HEIGHT, labelWidth, layoutBinaryTree, layoutHeapIndices } from "./layout";
import { useTweenedPositions } from "@/hooks/use-tweened-positions";
import { cn } from "@/lib/utils";

/**
 * Tree renderer
 * -------------
 * mode "tree" (binary search trees, call trees):
 *   state.tree = { root, nodes: { [id]: { id, label, sub?, tone?, left, right } } }
 *   state.visited?: ids          persistent "done" colouring (traversals)
 *   focus: { current, comparing: ids, path: ids, inserted, removing, found, swapping: ids }
 * mode "heap" (complete binary tree stored in an array):
 *   state.heap = [{ id, value }], state.heapSize?, state.sorted?: indices
 *   focus uses array vocabulary: comparing / swapping / active (indices), pointers
 * Both accept state.panels (stack, queue, list…). Nodes and edges are tweened together.
 */

const TONE_COLOR = {
  active: "var(--viz-active)",
  compare: "var(--viz-compare)",
  move: "var(--viz-move)",
  select: "var(--viz-select)",
  done: "var(--viz-done)",
  dim: "var(--viz-dim)",
};

const TONE_TAG = { active: "current", compare: "compare", move: "moving", select: "new", done: "✓" };

const ROLE_TO_TONE = {
  compare: "compare",
  swap: "move",
  shift: "move",
  take: "move",
  key: "select",
  active: "active",
  found: "done",
  placed: "done",
  sorted: "done",
  best: "done",
  consumed: "dim",
  eliminated: "dim",
};

const DEFAULT_LEGEND = [
  { role: "active", label: "Current", color: "active" },
  { role: "compare", label: "Comparing", color: "compare", dashed: true },
  { role: "select", label: "New node", color: "select" },
  { role: "done", label: "Done / found", color: "done" },
];

function nodeStyle(look) {
  if (!look) {
    return { fill: "var(--viz-default)", stroke: "var(--viz-default-stroke)", width: 1.5 };
  }
  const color = TONE_COLOR[look.tone];
  return {
    fill: `color-mix(in oklch, ${color} ${look.soft ? 18 : 38}%, var(--surface))`,
    stroke: color,
    width: look.heavy ? 3.5 : look.soft ? 2 : 2.5,
    dash: look.dashed ? "5 3" : undefined,
  };
}

function treeLook(node, focus, visited) {
  const id = node.id;
  const list = (v) => (Array.isArray(v) ? v : v === undefined || v === null ? [] : [v]);
  if (focus.found === id) return { tone: "done", heavy: true };
  if (focus.removing === id) return { tone: "move", heavy: true };
  if (list(focus.swapping).includes(id)) return { tone: "move", heavy: true };
  if (focus.current === id) return { tone: "active", heavy: true };
  if (list(focus.comparing).includes(id)) return { tone: "compare", dashed: true };
  if (focus.inserted === id) return { tone: "select", heavy: true };
  if (list(focus.path).includes(id)) return { tone: "active", soft: true };
  if (node.tone) return { tone: node.tone };
  if (visited.has(id)) return { tone: "done", soft: true };
  return null;
}

export function TreeRenderer({ frame, config = {}, transitionMs = 300 }) {
  const { state, step } = frame;
  const focus = step.focus ?? {};
  const heapMode = config.mode === "heap";

  // ---- model: nodes, edges and target positions (memoised so tweening is stable) ----
  const model = useMemo(() => {
    if (heapMode) {
      const heap = state.heap ?? [];
      const size = Math.min(state.heapSize ?? heap.length, heap.length);
      const { positions, width, height } = layoutHeapIndices(size);
      const targets = {};
      const nodes = [];
      const edges = [];
      for (let i = 0; i < size; i += 1) {
        targets[heap[i].id] = positions[i];
        nodes.push({ id: heap[i].id, label: String(heap[i].value), index: i });
        if (i > 0) edges.push({ from: heap[Math.floor((i - 1) / 2)].id, to: heap[i].id });
      }
      return { nodes, edges, targets, width, height };
    }
    const tree = state.tree ?? { root: null, nodes: {} };
    const { positions, order, width, height } = layoutBinaryTree(tree);
    const nodes = order.map((id) => tree.nodes[id]);
    const edges = [];
    for (const node of Object.values(tree.nodes)) {
      if (node.left) edges.push({ from: node.id, to: node.left });
      if (node.right) edges.push({ from: node.id, to: node.right });
    }
    return { nodes, edges, targets: positions, width, height };
  }, [heapMode, state.heap, state.heapSize, state.tree]);

  const positions = useTweenedPositions(model.targets, transitionMs);
  const visited = useMemo(() => new Set(state.visited ?? []), [state.visited]);
  const roles = heapMode ? resolveRoles(state.heap?.length ?? 0, { sorted: state.sorted }, focus) : null;

  const looks = new Map();
  for (const node of model.nodes) {
    if (heapMode) {
      const role = roles[node.index]?.role;
      const tone = ROLE_TO_TONE[role];
      looks.set(node.id, tone ? { tone, heavy: role === "swap" || role === "key", dashed: role === "compare" } : null);
    } else {
      looks.set(node.id, treeLook(node, focus, visited));
    }
  }

  const summary = heapMode
    ? `Heap with ${model.nodes.length} elements: ${model.nodes.map((n) => n.label).join(", ")}.`
    : `Tree with ${model.nodes.length} node${model.nodes.length === 1 ? "" : "s"}. In order: ${model.nodes.map((n) => n.label).join(", ") || "empty"}.`;

  const legend = (config.legend ?? DEFAULT_LEGEND).map((item) => ({ ...item, role: item.role ?? item.label }));
  const heapStripState = heapMode ? { ...state, items: state.heap ?? [], panels: undefined } : null;

  return (
    <div className="flex w-full flex-col gap-3">
      <svg
        viewBox={`0 0 ${model.width} ${Math.max(model.height, LEVEL_HEIGHT + 56)}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label={summary}
      >
        {model.nodes.length === 0 && (
          <text x={model.width / 2} y={60} textAnchor="middle" fontSize={14} fill="var(--muted-foreground)">
            {config.emptyText ?? "The tree is empty"}
          </text>
        )}

        {model.edges.map(({ from, to }) => {
          const a = positions[from];
          const b = positions[to];
          if (!a || !b) return null;
          const onPath = focus.path?.includes?.(from) && focus.path?.includes?.(to);
          return (
            <line
              key={`${from}-${to}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={onPath ? "var(--viz-active)" : "var(--viz-default-stroke)"}
              strokeWidth={onPath ? 3 : 2}
              strokeLinecap="round"
              className="viz-fade-in"
            />
          );
        })}

        {model.nodes.map((node) => {
          const pos = positions[node.id];
          if (!pos) return null;
          const look = looks.get(node.id);
          const style = nodeStyle(look);
          const width = labelWidth(node.label);
          const tag = node.tag ?? (look && !look.soft ? TONE_TAG[look.tone] : look?.tone === "done" ? "✓" : null);
          return (
            <g key={node.id} transform={`translate(${pos.x}, ${pos.y})`} data-node={node.id}>
              {look?.tone === "active" && look.heavy && (
                <rect
                  x={-width / 2 - 6}
                  y={-24}
                  width={width + 12}
                  height={48}
                  rx={24}
                  fill="none"
                  stroke="var(--viz-active)"
                  strokeWidth={2}
                  className="viz-ring"
                />
              )}
              <g className="viz-pop">
                <rect
                  x={-width / 2}
                  y={-18}
                  width={width}
                  height={36}
                  rx={18}
                  fill={style.fill}
                  stroke={style.stroke}
                  strokeWidth={style.width}
                  strokeDasharray={style.dash}
                  className="viz-fade"
                  style={{ transitionDuration: `${transitionMs}ms` }}
                />
                <text
                  textAnchor="middle"
                  dy="0.35em"
                  fontSize={13}
                  fontWeight={700}
                  fill="var(--viz-label)"
                  className="font-mono"
                >
                  {node.label}
                </text>
              </g>
              {node.sub !== undefined && node.sub !== null && node.sub !== "" && (
                <text y={34} textAnchor="middle" fontSize={11} fill="var(--muted-foreground)" className="font-mono">
                  {node.sub}
                </text>
              )}
              {tag && (
                <text
                  key={tag}
                  y={-26}
                  textAnchor="middle"
                  fontSize={9}
                  fontWeight={700}
                  fill={look ? TONE_COLOR[look.tone] : "var(--muted-foreground)"}
                  className={cn("viz-fade-in")}
                >
                  {tag}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {heapMode && (
        <div>
          <p className="mb-1 text-xs font-medium text-muted-foreground">Array (index order)</p>
          <ArrayRenderer
            frame={{ ...frame, state: heapStripState }}
            config={{ mode: "cells", hideLegend: true }}
            transitionMs={transitionMs}
          />
        </div>
      )}

      <StructurePanels panels={state.panels} focus={focus} />
      <VizLegend items={legend} />
    </div>
  );
}
