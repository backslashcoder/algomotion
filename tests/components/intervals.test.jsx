import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { IntervalRenderer } from "@/visualizations/intervals/interval-renderer";
import { getRenderer } from "@/visualizations/registry";
import { mergeIntervals } from "@/algorithms/arrays/merge-intervals";
import { generateTrace } from "@/engine/trace-generator";
import { getFrame } from "@/engine/state-reconstruction";

describe("IntervalRenderer", () => {
  const trace = generateTrace(mergeIntervals, { intervals: [[8, 10], [1, 3], [2, 6], [15, 18]] });
  const at = (predicate) => getFrame(trace, trace.steps.findIndex(predicate));

  it("is registered", () => {
    expect(getRenderer("intervals")).toBe(IntervalRenderer);
  });

  it("draws one row per interval with a readable summary and a legend", () => {
    const { container } = render(<IntervalRenderer frame={getFrame(trace, 0)} transitionMs={0} />);
    expect(container.querySelectorAll("[data-interval]")).toHaveLength(4);
    expect(screen.getByRole("img")).toHaveAccessibleName(/4 intervals: \[8, 10\], \[1, 3\], \[2, 6\], \[15, 18\]\. Merged so far: none/);
    expect(screen.getByRole("list", { name: "Legend" })).toHaveTextContent("Open merged block");
  });

  it("marks the interval being compared with a text cue and shows the end marker", () => {
    const { container } = render(<IntervalRenderer frame={at((s) => s.type === "compare")} transitionMs={0} />);
    expect(container.querySelector("[data-tone='compare']")).not.toBeNull();
    expect(screen.getByText("compare")).toBeInTheDocument();
    expect(container.textContent).toContain("end = 3");
  });

  it("shows merged blocks and the ✓ marks on absorbed intervals at the end", () => {
    const { container } = render(<IntervalRenderer frame={getFrame(trace, trace.steps.length - 1)} transitionMs={0} />);
    expect(container.querySelectorAll("[data-merged]")).toHaveLength(3);
    expect(container.querySelectorAll("[data-tone='done']")).toHaveLength(4);
    expect(screen.getByRole("img")).toHaveAccessibleName(/Merged so far: \[1, 6\], \[8, 10\], \[15, 18\]/);
  });

  it("orders rows by start after the sort step", () => {
    const { container } = render(<IntervalRenderer frame={at((s) => s.type === "sort")} transitionMs={0} />);
    const rows = [...container.querySelectorAll("[data-interval]")].map((g) => g.textContent);
    expect(rows[0]).toContain("[1, 3]");
    expect(rows[3]).toContain("[15, 18]");
  });
});
