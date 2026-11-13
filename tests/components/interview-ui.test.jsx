import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QuestionExplorer } from "@/components/interview/question-explorer";
import { HintReveal } from "@/components/interview/hint-reveal";
import { CodeBlock } from "@/components/interview/code-block";
import { SolvedToggle } from "@/components/interview/solved-toggle";
import { QUESTIONS, toListEntry } from "@/data/interview";
import { useProgressStore } from "@/stores/progress-store";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const entries = QUESTIONS.map(toListEntry);
const count = (predicate) => entries.filter(predicate).length;

beforeEach(() => {
  localStorage.clear();
  useProgressStore.setState({ solved: {} });
});

describe("QuestionExplorer", () => {
  it("lists all 50 questions with a progress bar", () => {
    render(<QuestionExplorer questions={entries} />);
    expect(screen.getByTestId("question-count")).toHaveTextContent("50 of 50");
    expect(screen.getByRole("progressbar", { name: "Questions solved" })).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getAllByRole("link")).toHaveLength(50);
    const links = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(new Set(links).size).toBe(50);
    expect(links).toContain("/interview/two-sum-hash-map");
  });

  it("filters by topic, difficulty, type and visualization, and combines filters", async () => {
    const user = userEvent.setup();
    render(<QuestionExplorer questions={entries} />);

    await user.click(screen.getByRole("button", { name: "Sorting" }));
    expect(screen.getByTestId("question-count")).toHaveTextContent(`${count((q) => q.topic === "sorting")} of 50`);

    await user.click(screen.getByRole("button", { name: "Hard" }));
    const hardSorting = count((q) => q.topic === "sorting" && q.difficulty === "hard");
    expect(screen.getByTestId("question-count")).toHaveTextContent(`${hardSorting} of 50`);
    expect(screen.getByRole("link", { name: /Count Inversions/ })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    await user.click(screen.getByRole("button", { name: "Concept" }));
    expect(screen.getByTestId("question-count")).toHaveTextContent(`${count((q) => q.kind === "concept")} of 50`);

    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    await user.click(screen.getByRole("button", { name: /Has a visualization/ }));
    expect(screen.getByTestId("question-count")).toHaveTextContent(`${count((q) => q.hasVisualizer)} of 50`);
    expect(screen.queryByRole("link", { name: /Merge Intervals/ })).toBeNull(); // no visualizer yet
  });

  it("searches titles, patterns and topics, and shows an empty state", async () => {
    const user = userEvent.setup();
    render(<QuestionExplorer questions={entries} />);
    await user.type(screen.getByRole("searchbox", { name: /search questions/i }), "monotonic deque");
    expect(screen.getByTestId("question-count")).toHaveTextContent("1 of 50");
    expect(screen.getByRole("link", { name: /Sliding Window Maximum/ })).toBeInTheDocument();
    await user.clear(screen.getByRole("searchbox"));
    await user.type(screen.getByRole("searchbox"), "qwertyuiop");
    expect(screen.getByRole("heading", { name: /no questions match/i })).toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: /clear filters/i })[0]);
    expect(screen.getByTestId("question-count")).toHaveTextContent("50 of 50");
  });

  it("reflects saved progress", () => {
    useProgressStore.setState({ solved: { "two-sum-hash-map": true, "sort-colors": true } });
    render(<QuestionExplorer questions={entries} />);
    expect(screen.getByTestId("progress-label")).toHaveTextContent("2 / 50 solved");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
    expect(screen.getAllByLabelText("Solved")).toHaveLength(2);
  });
});

describe("HintReveal", () => {
  it("reveals one hint at a time and then says there are no more", async () => {
    const user = userEvent.setup();
    render(<HintReveal hints={["first nudge", "second nudge", "third nudge"]} />);
    expect(screen.queryByText("first nudge")).toBeNull();
    await user.click(screen.getByRole("button", { name: /show a hint/i }));
    expect(screen.getByText("first nudge")).toBeInTheDocument();
    expect(screen.queryByText("second nudge")).toBeNull();
    expect(screen.getByRole("button", { name: /next hint/i })).toHaveTextContent("2 left");
    await user.click(screen.getByRole("button", { name: /next hint/i }));
    await user.click(screen.getByRole("button", { name: /next hint/i }));
    expect(screen.getByText("third nudge")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText(/that’s every hint/i)).toBeInTheDocument();
  });
});

describe("CodeBlock", () => {
  afterEach(() => vi.restoreAllMocks());

  it("copies the code and reports success", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn(() => Promise.resolve());
    // user-event installs its own clipboard stub in setup(), so override it afterwards
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<CodeBlock code="const a = 1;" />);
    await user.click(screen.getByRole("button", { name: "Copy code" }));
    expect(writeText).toHaveBeenCalledWith("const a = 1;");
    expect(await screen.findByText("Copied")).toBeInTheDocument();
  });

  it("handles a blocked clipboard without throwing", async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("denied")) },
      configurable: true,
    });
    render(<CodeBlock code="x" />);
    await user.click(screen.getByRole("button", { name: "Copy code" }));
    expect(await screen.findByText("Copy failed")).toBeInTheDocument();
  });
});

describe("SolvedToggle", () => {
  it("toggles, exposes pressed state and saves to localStorage", async () => {
    const user = userEvent.setup();
    render(<SolvedToggle slug="sort-colors" />);
    const button = screen.getByRole("button", { name: /mark as solved/i });
    expect(button).toHaveAttribute("aria-pressed", "false");
    await user.click(button);
    expect(screen.getByRole("button", { name: "Solved" })).toHaveAttribute("aria-pressed", "true");
    expect(JSON.parse(localStorage.getItem("algomotion:progress")).state.solved).toEqual({ "sort-colors": true });
    await user.click(screen.getByRole("button", { name: "Solved" }));
    expect(JSON.parse(localStorage.getItem("algomotion:progress")).state.solved).toEqual({});
  });

  it("restores saved progress after hydration", async () => {
    localStorage.setItem(
      "algomotion:progress",
      JSON.stringify({ state: { solved: { "sort-colors": true } }, version: 1 }),
    );
    await act(async () => {
      render(<SolvedToggle slug="sort-colors" />);
    });
    expect(await screen.findByRole("button", { name: "Solved" })).toBeInTheDocument();
  });
});
