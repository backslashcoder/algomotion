"use client";

import { StructurePanels } from "../shared/panels";
import { VizLegend } from "../shared/legend";

/**
 * Board renderer (N-Queens)
 * -------------------------
 * state.board = { n, queens: [[row, col], ...] }
 * focus: { trying: [r, c], attackers: [[r, c], ...], placed: [r, c], removed: [r, c], row: r }
 * Also renders state.panels.
 */

const LEGEND = [
  { role: "queen", label: "Queen", color: "done" },
  { role: "trying", label: "Square being tried", color: "active" },
  { role: "attack", label: "Attacked by", color: "error", dashed: true },
];

export function BoardRenderer({ frame, transitionMs = 300 }) {
  const { state, step } = frame;
  const focus = step.focus ?? {};
  const { n, queens } = state.board;
  const cell = Math.min(64, Math.floor(480 / n));
  const size = cell * n;
  const center = ([r, c]) => ({ x: c * cell + cell / 2, y: r * cell + cell / 2 });
  const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
  const attackers = focus.attackers ?? [];

  const summary = `${n} by ${n} board. Queens at ${queens.map(([r, c]) => `row ${r + 1} column ${c + 1}`).join("; ") || "none"}.${
    focus.trying ? ` Trying row ${focus.trying[0] + 1}, column ${focus.trying[1] + 1}.` : ""
  }`;

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <svg
        viewBox={`-4 -4 ${size + 8} ${size + 8}`}
        className="h-auto w-full max-w-[420px]"
        role="img"
        aria-label={summary}
      >
        {Array.from({ length: n * n }, (_, i) => {
          const r = Math.floor(i / n);
          const c = i % n;
          const dark = (r + c) % 2 === 1;
          const trying = same(focus.trying, [r, c]);
          return (
            <g key={i}>
              <rect
                x={c * cell}
                y={r * cell}
                width={cell}
                height={cell}
                fill={dark ? "var(--viz-default)" : "var(--surface-2)"}
              />
              {focus.row === r && (
                <rect x={c * cell} y={r * cell} width={cell} height={cell} fill="var(--viz-active)" fillOpacity={0.12} />
              )}
              {trying && (
                <rect
                  x={c * cell + 2}
                  y={r * cell + 2}
                  width={cell - 4}
                  height={cell - 4}
                  fill="none"
                  stroke="var(--viz-active)"
                  strokeWidth={3}
                  className="viz-ring"
                />
              )}
            </g>
          );
        })}
        <rect x={0} y={0} width={size} height={size} fill="none" stroke="var(--viz-default-stroke)" strokeWidth={2} />

        {/* lines from the square being tried to the queens that attack it */}
        {focus.trying &&
          attackers.map((a) => {
            const from = center(focus.trying);
            const to = center(a);
            return (
              <line
                key={`${a[0]}-${a[1]}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="var(--viz-error)"
                strokeWidth={3}
                strokeDasharray="6 4"
                strokeLinecap="round"
                className="viz-fade-in viz-march"
              />
            );
          })}

        {queens.map(([r, c]) => {
          const { x, y } = center([r, c]);
          const attacking = attackers.some((a) => same(a, [r, c]));
          const fresh = same(focus.placed, [r, c]);
          return (
            <g
              key={`${r}-${c}`}
              transform={`translate(${x}, ${y})`}
              className={fresh ? "viz-pop" : undefined}
              data-queen={`${r},${c}`}
            >
              <circle r={cell * 0.36} fill={attacking ? "var(--viz-error)" : "var(--viz-done)"} fillOpacity={0.35} stroke={attacking ? "var(--viz-error)" : "var(--viz-done)"} strokeWidth={2.5} />
              <text textAnchor="middle" dy="0.35em" fontSize={cell * 0.5} fill="var(--viz-label)" aria-hidden="true">
                ♛
              </text>
            </g>
          );
        })}

        {focus.trying && !queens.some(([r, c]) => same([r, c], focus.trying)) && (
          <text
            x={center(focus.trying).x}
            y={center(focus.trying).y}
            textAnchor="middle"
            dy="0.35em"
            fontSize={cell * 0.45}
            fill="var(--viz-active)"
            opacity={0.85}
            aria-hidden="true"
            style={{ transitionDuration: `${transitionMs}ms` }}
          >
            ♛
          </text>
        )}
      </svg>
      <StructurePanels panels={state.panels} focus={focus} />
      <VizLegend items={LEGEND} />
    </div>
  );
}
