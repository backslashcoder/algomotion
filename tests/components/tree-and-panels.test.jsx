import { describe, it, expect, vi, afterEach } from "vitest";
import { render, renderHook, screen, within, act } from "@testing-library/react";
import { TreeRenderer } from "@/visualizations/tree/tree-renderer";
import { StructurePanels } from "@/visualizations/shared/panels";
import { getRenderer } from "@/visualizations/registry";
import { useTweenedPositions } from "@/hooks/use-tweened-positions";
import { bstInsert } from "@/algorithms/trees/bst-insert";
import { bstDelete } from "@/algorithms/trees/bst-delete";
import { treeTraversals } from "@/algorithms/trees/tree-traversals";
import { heapSort } from "@/algorithms/trees/heap-sort";
import { stackPanel, mapPanel, queuePanel, rowPanel, listPanel, panelFocus } from "@/algorithms/shared/panels";
import { generateTrace } from "@/engine/trace-generator";
import { getFrame } from "@/engine/state-reconstruction";

const stepIndex = (trace, predicate) => trace.steps.findIndex(predicate);

describe("TreeRenderer (tree mode)", () => {
  it("is registered for the tree type", () => {
    expect(getRenderer("tree")).toBe(TreeRenderer);
  });

  it("draws every node with an accessible summary and marks the new node", () => {
    const trace = generateTrace(bstInsert, { values: [50, 30, 70] });
    const index = stepIndex(trace, (s) => s.type === "insert" && s.explanation.includes("30"));
    render(<TreeRenderer frame={getFrame(trace, index)} config={{ mode: "tree" }} transitionMs={0} />);
    const svg = screen.getByRole("img");
    expect(svg).toHaveAccessibleName(/Tree with 2 nodes\. In order: 30, 50/);
    expect(within(svg).getByText("new")).toBeInTheDocument(); // non-colour cue
    expect(svg.querySelectorAll("[data-node]")).toHaveLength(2);
  });

  it("shows the empty-tree message before the first insert", () => {
    const trace = generateTrace(bstInsert, { values: [5] });
    render(<TreeRenderer frame={getFrame(trace, 0)} config={{ mode: "tree", emptyText: "Nothing here yet" }} transitionMs={0} />);
    expect(screen.getByText("Nothing here yet")).toBeInTheDocument();
  });

  it("labels the current node during a traversal and shows stack and output panels", () => {
    const trace = generateTrace(treeTraversals, { values: [50, 30, 70], order: "inorder" });
    const index = stepIndex(trace, (s) => s.type === "visit");
    render(<TreeRenderer frame={getFrame(trace, index)} config={{ mode: "tree" }} transitionMs={0} />);
    expect(within(screen.getByRole("img")).getByText("current")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Call stack (recursion)" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Output so far" })).toHaveTextContent("30");
  });

  it("highlights the node being removed", () => {
    const trace = generateTrace(bstDelete, { values: [50, 30, 70], target: 30 });
    const index = stepIndex(trace, (s) => s.type === "case-leaf");
    render(<TreeRenderer frame={getFrame(trace, index)} config={{ mode: "tree" }} transitionMs={0} />);
    expect(within(screen.getByRole("img")).getByText("moving")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Deletion case" })).toHaveTextContent("Leaf");
  });
});

describe("TreeRenderer (heap mode)", () => {
  it("draws the heap as a tree plus its backing array and hides extracted nodes", () => {
    const trace = generateTrace(heapSort, { array: [4, 1, 3, 2] });
    render(<TreeRenderer frame={getFrame(trace, 0)} config={{ mode: "heap" }} transitionMs={0} />);
    expect(screen.getByText("Array (index order)")).toBeInTheDocument();
    const images = screen.getAllByRole("img");
    expect(images[0]).toHaveAccessibleName(/Heap with 4 elements: 4, 1, 3, 2/);
    expect(images[1]).toHaveAccessibleName(/Array of 4 values/);
  });

  it("shrinks the drawn tree as elements move into the sorted suffix", () => {
    const trace = generateTrace(heapSort, { array: [4, 1, 3, 2] });
    const index = stepIndex(trace, (s) => s.type === "swap-root");
    const { container } = render(<TreeRenderer frame={getFrame(trace, index)} config={{ mode: "heap" }} transitionMs={0} />);
    expect(container.querySelectorAll("[data-node]")).toHaveLength(3);
    expect(screen.getAllByRole("img")[0]).toHaveAccessibleName(/Heap with 3 elements/);
  });
});

describe("StructurePanels", () => {
  const panels = [
    stackPanel("stack", "My stack", [{ id: "a", label: "A" }, { id: "b", label: "B" }]),
    queuePanel("queue", "My queue", [{ id: "q1", label: "1" }]),
    mapPanel("map", "My map", [{ id: "k5", label: "5", sub: "index 2" }]),
    rowPanel("row", "My row", [{ id: "r0", label: "x" }, { id: "r1", label: "y" }]),
    listPanel("list", "My list", [], { empty: "nothing here" }),
  ];

  it("renders every kind with accessible names, stack top first", () => {
    render(<StructurePanels panels={panels} focus={{}} />);
    const stack = screen.getByRole("list", { name: "My stack" });
    expect(within(stack).getAllByText(/^[AB]$/).map((n) => n.textContent)).toEqual(["B", "A"]);
    expect(screen.getByText("← top")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "My map" })).toHaveTextContent("5→index 2");
    expect(screen.getByRole("list", { name: "My queue" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "My row" })).toHaveTextContent("x0y1");
    expect(screen.getByText("nothing here")).toBeInTheDocument();
    expect(screen.getByText("front")).toBeInTheDocument();
  });

  it("renders nothing without panels", () => {
    const { container } = render(<StructurePanels panels={undefined} focus={{}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("applies transient focus highlights to the named items only", () => {
    const { container } = render(<StructurePanels panels={panels} focus={{ panel: panelFocus("stack", ["a"], "done") }} />);
    const a = container.querySelector("[data-panel-item='a']");
    const b = container.querySelector("[data-panel-item='b']");
    expect(a.getAttribute("style")).toContain("--viz-done");
    expect(b.getAttribute("style") ?? "").not.toContain("--viz-done");
  });
});

describe("useTweenedPositions", () => {
  afterEach(() => vi.useRealTimers());

  it("returns the target immediately when the duration is zero (reduced motion)", () => {
    const a = { n1: { x: 0, y: 0 } };
    const b = { n1: { x: 100, y: 50 } };
    const { result, rerender } = renderHook(({ target }) => useTweenedPositions(target, 0), { initialProps: { target: a } });
    expect(result.current).toBe(a);
    rerender({ target: b });
    expect(result.current).toBe(b);
  });

  it("glides from the old position to the new one and settles exactly on the target", () => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
    const a = { n1: { x: 0, y: 0 } };
    const b = { n1: { x: 100, y: 50 }, n2: { x: 10, y: 10 } };
    const { result, rerender } = renderHook(({ target }) => useTweenedPositions(target, 200), { initialProps: { target: a } });
    expect(result.current.n1).toEqual({ x: 0, y: 0 });
    rerender({ target: b });
    act(() => { vi.advanceTimersByTime(100); });
    expect(result.current.n1.x).toBeGreaterThan(0);
    expect(result.current.n1.x).toBeLessThan(100);
    expect(result.current.n2).toBeDefined(); // new nodes appear immediately
    act(() => { vi.advanceTimersByTime(300); });
    expect(result.current.n1).toEqual({ x: 100, y: 50 });
  });

  it("cancels the animation on unmount (no updates after unmount)", () => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
    const spy = vi.spyOn(globalThis, "cancelAnimationFrame");
    const { rerender, unmount } = renderHook(({ target }) => useTweenedPositions(target, 200), {
      initialProps: { target: { a: { x: 0, y: 0 } } },
    });
    rerender({ target: { a: { x: 50, y: 0 } } });
    unmount();
    expect(spy).toHaveBeenCalled();
  });
});
