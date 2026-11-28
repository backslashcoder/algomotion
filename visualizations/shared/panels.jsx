"use client";

import { cn } from "@/lib/utils";

/**
 * Structure panels
 * ----------------
 * Small supporting views (stack, queue, deque, hash map, list, row of cells) that any renderer can
 * show under its main drawing. They live in the persistent state:
 *
 *   state.panels = [{ id, kind, title, items: [{ id, label, sub?, tone? }], empty? }]
 *   kind: "stack" (top first) | "queue" | "deque" | "map" (label → sub) | "list" | "row" (indexed cells)
 *
 * Transient highlights come from the step's focus:
 *   focus.panel = { [panelId]: { active: [itemId, ...], tone: "active" | "compare" | "move" | "done" } }
 */

const TONE_COLOR = {
  active: "var(--viz-active)",
  compare: "var(--viz-compare)",
  move: "var(--viz-move)",
  done: "var(--viz-done)",
  select: "var(--viz-select)",
};

function chipStyle(tone, highlighted) {
  const color = TONE_COLOR[highlighted ?? tone];
  if (!color) return undefined;
  return {
    borderColor: color,
    background: `color-mix(in oklch, ${color} ${highlighted ? 40 : 22}%, transparent)`,
    boxShadow: highlighted ? `0 0 10px color-mix(in oklch, ${color} 55%, transparent)` : undefined,
  };
}

function Chip({ item, highlight, className }) {
  const highlighted = highlight?.active?.includes(item.id) ? (highlight.tone ?? "active") : null;
  return (
    <li
      className={cn(
        "viz-pop inline-flex min-w-9 flex-col items-center justify-center rounded-md border-2 px-2 py-1 font-mono text-sm font-semibold leading-tight transition-[background,box-shadow,border-color] duration-300",
        !item.tone && !highlighted && "border-[var(--viz-default-stroke)] bg-[var(--viz-default)]",
        className,
      )}
      style={chipStyle(item.tone, highlighted)}
      data-panel-item={item.id}
    >
      <span>{item.label}</span>
      {item.sub !== undefined && item.sub !== null && (
        <span className="text-[10px] font-normal text-muted-foreground">{item.sub}</span>
      )}
    </li>
  );
}

function PanelBody({ panel, highlight }) {
  const { kind, items } = panel;
  if (items.length === 0) {
    return <p className="text-xs text-muted-foreground">{panel.empty ?? "empty"}</p>;
  }
  if (kind === "stack") {
    // top of the stack is the last item and is drawn first
    const top = [...items].reverse();
    return (
      <ul className="flex max-h-48 flex-col gap-1 overflow-y-auto" aria-label={panel.title}>
        {top.map((item, i) => (
          <div key={item.id} className="flex items-center gap-2">
            <Chip item={item} highlight={highlight} className="min-w-20 flex-row justify-between gap-3" />
            {i === 0 && <span className="text-[10px] font-medium text-muted-foreground">← top</span>}
          </div>
        ))}
      </ul>
    );
  }
  if (kind === "map") {
    return (
      <ul className="grid gap-1" aria-label={panel.title}>
        {items.map((item) => {
          const highlighted = highlight?.active?.includes(item.id) ? (highlight.tone ?? "active") : null;
          return (
            <li
              key={item.id}
              data-panel-item={item.id}
              className="viz-pop flex items-center justify-between gap-3 rounded-md border px-2.5 py-1 font-mono text-sm transition-colors duration-300"
              style={chipStyle(item.tone, highlighted)}
            >
              <span className="font-semibold">{item.label}</span>
              <span aria-hidden="true" className="text-muted-foreground">→</span>
              <span>{item.sub}</span>
            </li>
          );
        })}
      </ul>
    );
  }
  if (kind === "row") {
    return (
      <ol className="flex flex-wrap gap-1" aria-label={panel.title}>
        {items.map((item, i) => (
          <div key={item.id} className="flex flex-col items-center gap-0.5">
            <Chip item={item} highlight={highlight} />
            <span className="font-mono text-[10px] text-muted-foreground">{i}</span>
          </div>
        ))}
      </ol>
    );
  }
  // queue, deque, list: horizontal
  return (
    <div className="flex items-center gap-2">
      {(kind === "queue" || kind === "deque") && (
        <span className="text-[10px] font-medium text-muted-foreground">front</span>
      )}
      <ol className="flex flex-wrap items-center gap-1.5" aria-label={panel.title}>
        {items.map((item) => (
          <Chip key={item.id} item={item} highlight={highlight} />
        ))}
      </ol>
      {(kind === "queue" || kind === "deque") && (
        <span className="text-[10px] font-medium text-muted-foreground">back</span>
      )}
    </div>
  );
}

/** Renders every panel in `state.panels` (renders nothing when there are none). */
export function StructurePanels({ panels, focus }) {
  if (!Array.isArray(panels) || panels.length === 0) return null;
  return (
    <div className="grid gap-3 sm:grid-cols-2" data-testid="structure-panels">
      {panels.map((panel) => (
        <section
          key={panel.id}
          aria-label={panel.title}
          className={cn(
            "rounded-lg border bg-surface-2/60 px-3 py-2",
            panel.wide && "sm:col-span-2",
          )}
        >
          <h3 className="mb-1.5 text-xs font-medium text-foreground">{panel.title}</h3>
          <PanelBody panel={panel} highlight={focus?.panel?.[panel.id]} />
        </section>
      ))}
    </div>
  );
}
