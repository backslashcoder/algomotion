/**
 * Builders for the structure panels shown by visualizations/shared/panels.jsx.
 * Items need stable ids so React can animate them; `tone` is a persistent colour hint.
 */
const panel = (id, kind, title, items, extra = {}) => ({ id, kind, title, items, ...extra });

export const stackPanel = (id, title, items, extra) => panel(id, "stack", title, items, extra);
export const queuePanel = (id, title, items, extra) => panel(id, "queue", title, items, extra);
export const dequePanel = (id, title, items, extra) => panel(id, "deque", title, items, extra);
export const mapPanel = (id, title, items, extra) => panel(id, "map", title, items, extra);
export const listPanel = (id, title, items, extra) => panel(id, "list", title, items, extra);
export const rowPanel = (id, title, items, extra) => panel(id, "row", title, items, extra);

/** Focus helper: highlight items of a panel for one step. */
export const panelFocus = (id, active, tone = "active") => ({ [id]: { active, tone } });
