"use client";

import { StructurePanels } from "../shared/panels";
import { VizLegend } from "../shared/legend";
import { cn } from "@/lib/utils";

/**
 * Table renderer (dynamic programming grids)
 * ------------------------------------------
 * state.table = { corner?, rows: [label], cols: [label], cells: [[value | null]] }
 * state.path  = [[r, c], ...]       persistent traceback path
 * state.caption? = string           one line shown above the table
 * focus: { active: [r, c], reading: [[r, c], ...] }
 * Also renders state.panels.
 */

const LEGEND = [
  { role: "active", label: "Cell being computed", color: "active" },
  { role: "reading", label: "Cells it reads", color: "compare", dashed: true },
  { role: "path", label: "Traceback path", color: "done" },
];

const sameCell = (a, r, c) => Array.isArray(a) && a[0] === r && a[1] === c;

export function TableRenderer({ frame, config = {} }) {
  const { state, step } = frame;
  const focus = step.focus ?? {};
  const { rows, cols, cells, corner } = state.table;
  const reading = focus.reading ?? [];
  const path = state.path ?? [];

  return (
    <div className="flex w-full flex-col gap-3">
      {state.caption && <p className="text-sm text-muted-foreground">{state.caption}</p>}
      <div className="overflow-x-auto rounded-lg border bg-surface">
        <table
          className="w-full border-collapse text-center font-mono text-sm"
          aria-label={config.ariaLabel ?? "Dynamic programming table"}
        >
          <thead>
            <tr>
              <th scope="col" className="border-b border-r bg-surface-2/60 px-2 py-1.5 text-xs font-normal text-muted-foreground">
                {corner ?? ""}
              </th>
              {cols.map((label, c) => (
                <th key={c} scope="col" className="min-w-10 border-b bg-surface-2/60 px-2 py-1.5 text-xs font-medium">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((rowLabel, r) => (
              <tr key={r}>
                <th scope="row" className="whitespace-nowrap border-r bg-surface-2/60 px-2 py-1.5 text-left text-xs font-medium">
                  {rowLabel}
                </th>
                {cells[r].map((value, c) => {
                  const isActive = sameCell(focus.active, r, c);
                  const isReading = reading.some((cell) => sameCell(cell, r, c));
                  const onPath = path.some((cell) => sameCell(cell, r, c));
                  const status = isActive ? "active" : isReading ? "reading" : onPath ? "path" : value === null ? "empty" : "filled";
                  return (
                    <td
                      key={c}
                      data-cell={`${r},${c}`}
                      data-state={status}
                      aria-current={isActive ? "step" : undefined}
                      className={cn(
                        "h-10 min-w-10 border px-2 py-1 text-center transition-colors duration-300",
                        status === "active" && "border-[var(--viz-active)] bg-[color-mix(in_oklch,var(--viz-active)_38%,transparent)] font-bold ring-2 ring-inset ring-[var(--viz-active)]",
                        status === "reading" && "border-dashed border-[var(--viz-compare)] bg-[color-mix(in_oklch,var(--viz-compare)_24%,transparent)] border-2",
                        status === "path" && "border-[var(--viz-done)] bg-[color-mix(in_oklch,var(--viz-done)_36%,transparent)] font-semibold",
                        status === "empty" && "text-muted-foreground/50",
                      )}
                    >
                      <span key={String(value)} className={value === null ? undefined : "viz-pop inline-block"}>
                        {value === null ? "·" : String(value)}
                      </span>
                      {isActive && <span className="sr-only"> (being computed)</span>}
                      {isReading && <span className="sr-only"> (read by the current cell)</span>}
                      {onPath && !isActive && <span className="sr-only"> (on the traceback path)</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <StructurePanels panels={state.panels} focus={focus} />
      <VizLegend items={config.legend ?? LEGEND} />
    </div>
  );
}
