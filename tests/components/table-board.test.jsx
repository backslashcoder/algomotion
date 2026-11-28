import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { TableRenderer } from "@/visualizations/table/table-renderer";
import { BoardRenderer } from "@/visualizations/board/board-renderer";
import { TreeRenderer } from "@/visualizations/tree/tree-renderer";
import { getRenderer } from "@/visualizations/registry";
import { knapsack } from "@/algorithms/dp/knapsack";
import { lcs } from "@/algorithms/dp/lcs";
import { nQueens } from "@/algorithms/recursion/n-queens";
import { fibonacciMemoization } from "@/algorithms/recursion/fibonacci";
import { generateTrace } from "@/engine/trace-generator";
import { getFrame } from "@/engine/state-reconstruction";

const find = (trace, predicate) => trace.steps.findIndex(predicate);

describe("TableRenderer", () => {
  it("is registered", () => {
    expect(getRenderer("table")).toBe(TableRenderer);
    expect(getRenderer("board")).toBe(BoardRenderer);
  });

  it("renders headers, prefilled base row, and marks the active and read cells with text cues", () => {
    const trace = generateTrace(knapsack, { weights: [2, 3], values: [3, 4], capacity: 4 });
    const index = find(trace, (s) => s.type === "consider");
    const { container } = render(<TableRenderer frame={getFrame(trace, index)} config={knapsack.visualization.config} />);
    const table = screen.getByRole("table");
    expect(table).toHaveAccessibleName(/Knapsack table/);
    expect(within(table).getAllByRole("columnheader")).toHaveLength(1 + 5); // corner + capacities 0..4
    expect(within(table).getByRole("rowheader", { name: "item 1 (w=2, v=3)" })).toBeInTheDocument();
    const active = container.querySelector("[data-state='active']");
    expect(active).toHaveAttribute("aria-current", "step");
    expect(active).toHaveTextContent("being computed");
    expect(container.querySelectorAll("[data-state='reading']").length).toBeGreaterThanOrEqual(1);
    expect(container.querySelectorAll("[data-state='empty']").length).toBeGreaterThan(0);
    expect(screen.getByRole("list", { name: "Legend" })).toHaveTextContent("Cell being computed");
  });

  it("shows computed values and the traceback path at the end", () => {
    const trace = generateTrace(lcs, { a: "AB", b: "AB" });
    const { container } = render(<TableRenderer frame={getFrame(trace, trace.steps.length - 1)} config={lcs.visualization.config} />);
    expect(container.querySelector("[data-cell='2,2']")).toHaveTextContent("2");
    expect(container.querySelectorAll("[data-state='path']").length).toBeGreaterThanOrEqual(3);
    expect(screen.getByRole("list", { name: /Common subsequence/ })).toHaveTextContent("AB");
  });
});

describe("BoardRenderer", () => {
  it("draws the board, queens and a text summary of the position", () => {
    const trace = generateTrace(nQueens, { n: 4, mode: "first" });
    const index = find(trace, (s) => s.type === "place");
    const { container } = render(<BoardRenderer frame={getFrame(trace, index)} />);
    expect(screen.getByRole("img")).toHaveAccessibleName(/4 by 4 board\. Queens at row 1 column 1/);
    expect(container.querySelectorAll("[data-queen]")).toHaveLength(1);
  });

  it("draws attack lines when the square being tried is attacked", () => {
    const trace = generateTrace(nQueens, { n: 4, mode: "first" });
    const index = find(trace, (s) => s.type === "try" && s.focus.attackers.length > 0);
    const { container } = render(<BoardRenderer frame={getFrame(trace, index)} />);
    expect(container.querySelectorAll("line").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("img")).toHaveAccessibleName(/Trying row/);
  });

  it("lists solutions in the panel at the end", () => {
    const trace = generateTrace(nQueens, { n: 4, mode: "all" });
    render(<BoardRenderer frame={getFrame(trace, trace.steps.length - 1)} />);
    expect(screen.getByRole("list", { name: /Solutions found/ })).toHaveTextContent("[2, 4, 1, 3]");
    expect(screen.getByRole("list", { name: /Solutions found/ })).toHaveTextContent("[3, 1, 4, 2]");
  });
});

describe("call tree rendering", () => {
  it("shows cached calls with the compare tone and results under the nodes", () => {
    const trace = generateTrace(fibonacciMemoization, { n: 5 });
    const index = find(trace, (s) => s.type === "cache-hit");
    const { container } = render(<TreeRenderer frame={getFrame(trace, index)} config={{ mode: "tree" }} transitionMs={0} />);
    expect(container.querySelectorAll("[data-node]").length).toBeGreaterThanOrEqual(5);
    expect(screen.getByRole("region", { name: "Call stack" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: /Memo table/ })).toBeInTheDocument();
    expect(within(screen.getByRole("img")).getAllByText(/^= \d+/).length).toBeGreaterThan(0);
  });
});
