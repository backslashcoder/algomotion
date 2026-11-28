"use client";

import { StructurePanels } from "../shared/panels";
import { VizLegend } from "../shared/legend";

/**
 * Interval renderer (merge intervals, scheduling)
 * ------------------------------------------------
 * state.intervals = [{ id, start, end, tone? }]   drawn one per row, in the current order
 * state.merged    = [{ id, start, end }]          the output blocks, drawn on their own row
 * state.axis      = { min, max }
 * state.cursor?   = number                         dashed vertical marker (end of the open block)
 * focus: { current: id }  (the interval being compared)
 */

const WIDTH = 800;
const LABEL = 92;
const PAD = 28;
const ROW = 34;
const TOP = 40;

const TONES = {
  active: "var(--viz-active)",
  compare: "var(--viz-compare)",
  done: "var(--viz-done)",
};

const LEGEND = [
  { role: "compare", label: "Interval being compared", color: "compare", dashed: true },
  { role: "done", label: "Already merged", color: "done" },
  { role: "active", label: "Open merged block", color: "active" },
];

export function IntervalRenderer({ frame, transitionMs = 300 }) {
  const { state, step } = frame;
  const focus = step.focus ?? {};
  const items = state.intervals;
  const merged = state.merged ?? [];
  const { min, max } = state.axis;
  const span = Math.max(max - min, 1);
  const x = (v) => LABEL + ((v - min) / span) * (WIDTH - LABEL - PAD);
  const mergedTop = TOP + items.length * ROW + 34;
  const height = mergedTop + ROW + 28;
  const tickEvery = span <= 12 ? 1 : span <= 30 ? 2 : 5;
  const ticks = [];
  for (let v = Math.ceil(min / tickEvery) * tickEvery; v <= max; v += tickEvery) ticks.push(v);

  const bar = (start, end) => ({ x: x(start), width: Math.max(x(end) - x(start), 10) });
  const summary = `${items.length} intervals: ${items.map((i) => `[${i.start}, ${i.end}]`).join(", ")}. Merged so far: ${merged.map((m) => `[${m.start}, ${m.end}]`).join(", ") || "none"}.`;

  return (
    <div className="flex w-full flex-col gap-3">
      <svg viewBox={`0 0 ${WIDTH} ${height}`} className="h-auto w-full" role="img" aria-label={summary}>
        {/* axis */}
        <line x1={LABEL} x2={WIDTH - PAD} y1={TOP - 12} y2={TOP - 12} stroke="var(--viz-default-stroke)" />
        {ticks.map((v) => (
          <g key={v}>
            <line x1={x(v)} x2={x(v)} y1={TOP - 16} y2={TOP - 8} stroke="var(--viz-default-stroke)" />
            <text x={x(v)} y={TOP - 22} textAnchor="middle" fontSize={11} fill="var(--muted-foreground)" className="font-mono">
              {v}
            </text>
          </g>
        ))}

        {/* open-block end marker */}
        {typeof state.cursor === "number" && (
          <g className="viz-fade-in" key={`cursor-${state.cursor}`}>
            <line
              x1={x(state.cursor)}
              x2={x(state.cursor)}
              y1={TOP - 12}
              y2={mergedTop - 6}
              stroke="var(--viz-active)"
              strokeWidth={2}
              strokeDasharray="5 4"
              className="viz-march"
            />
            <text x={x(state.cursor)} y={mergedTop - 12 + 22} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--viz-active)" className="font-mono" aria-hidden="true">
              end = {state.cursor}
            </text>
          </g>
        )}

        {items.map((item, row) => {
          const isCurrent = focus.current === item.id;
          const tone = isCurrent ? "compare" : item.tone;
          const color = tone ? TONES[tone] : "var(--viz-default-stroke)";
          const { x: bx, width } = bar(item.start, item.end);
          return (
            <g
              key={item.id}
              className="viz-move"
              style={{ transform: `translate(0px, ${TOP + row * ROW}px)`, transitionDuration: `${transitionMs}ms` }}
              data-interval={item.id}
              data-tone={tone ?? "default"}
            >
              <text x={LABEL - 10} y={ROW / 2} textAnchor="end" dy="0.35em" fontSize={12} fill="var(--viz-label)" className="font-mono">
                [{item.start}, {item.end}]
              </text>
              <rect
                x={bx}
                y={4}
                width={width}
                height={ROW - 12}
                rx={6}
                fill={tone ? `color-mix(in oklch, ${color} 40%, var(--surface))` : "var(--viz-default)"}
                stroke={color}
                strokeWidth={isCurrent ? 3 : 2}
                strokeDasharray={isCurrent ? "5 3" : undefined}
                className="viz-fade"
                style={{ transitionDuration: `${transitionMs}ms` }}
              />
              {isCurrent && (
                <text x={bx + width + 8} y={ROW / 2} dy="0.35em" fontSize={10} fontWeight={700} fill={color} className="viz-fade-in">
                  compare
                </text>
              )}
              {tone === "done" && !isCurrent && (
                <text x={bx + width + 8} y={ROW / 2} dy="0.35em" fontSize={11} fill={color} aria-hidden="true">
                  ✓
                </text>
              )}
            </g>
          );
        })}

        {/* merged output */}
        <text x={LABEL - 10} y={mergedTop + ROW / 2} textAnchor="end" dy="0.35em" fontSize={12} fontWeight={700} fill="var(--foreground)">
          merged
        </text>
        <line x1={LABEL} x2={WIDTH - PAD} y1={mergedTop - 8} y2={mergedTop - 8} stroke="var(--border)" strokeDasharray="2 4" />
        {merged.map((block, i) => {
          const { x: bx, width } = bar(block.start, block.end);
          const open = i === merged.length - 1 && state.open;
          const color = open ? TONES.active : TONES.done;
          return (
            <g key={block.id} className="viz-pop" data-merged={block.id}>
              <rect
                x={bx}
                y={mergedTop + 4}
                width={width}
                height={ROW - 8}
                rx={6}
                fill={`color-mix(in oklch, ${color} 45%, var(--surface))`}
                stroke={color}
                strokeWidth={3}
                className="viz-fade"
                style={{ transitionDuration: `${transitionMs}ms` }}
              />
              <text x={bx + width / 2} y={mergedTop + ROW / 2} textAnchor="middle" dy="0.35em" fontSize={11} fontWeight={700} fill="var(--viz-label)" className="font-mono">
                [{block.start}, {block.end}]
              </text>
            </g>
          );
        })}
      </svg>
      <StructurePanels panels={state.panels} focus={focus} />
      <VizLegend items={LEGEND} />
    </div>
  );
}
