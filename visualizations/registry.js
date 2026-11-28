import { ArrayRenderer } from "./array/array-renderer";
import { GraphRenderer } from "./graph/graph-renderer";
import { TreeRenderer } from "./tree/tree-renderer";
import { TableRenderer } from "./table/table-renderer";
import { BoardRenderer } from "./board/board-renderer";
import { IntervalRenderer } from "./intervals/interval-renderer";
import { StatePanelRenderer } from "./state-panel/state-panel-renderer";

export { StatePanelRenderer };

/**
 * Visualization adapter registry: maps `definition.visualization.type` to a renderer.
 *
 * Renderer contract:  <Renderer frame={{ state, step, index }} config={...} transitionMs={n} />
 * A renderer reads state + step.focus only. It never runs algorithm logic.
 *
 * Planned types (add a renderer module and one line here): tree, table, call-stack,
 * heap, linked-list, hash-table, trie, geometry, string-match.
 */
export const RENDERERS = {
  array: ArrayRenderer,
  graph: GraphRenderer,
  tree: TreeRenderer,
  table: TableRenderer,
  board: BoardRenderer,
  intervals: IntervalRenderer,
  "state-panel": StatePanelRenderer,
};

export function getRenderer(type) {
  return RENDERERS[type] ?? StatePanelRenderer;
}

export function listVisualizationTypes() {
  return Object.keys(RENDERERS);
}
