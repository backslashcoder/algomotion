import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QuestionExplorer } from "@/components/interview/question-explorer";
import { HintReveal } from "@/components/interview/hint-reveal";
import { CodeBlock } from "@/components/interview/code-block";
import { SolvedToggle } from "@/components/interview/solved-toggle";
import { ReviewButtons } from "@/components/interview/review-buttons";
import { RevisitPanel } from "@/components/interview/revisit-panel";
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
const TOTAL = entries.length;
const count = (predicate) => entries.filter(predicate).length;

beforeEach(() => {
  localStorage.clear();
  useProgressStore.setState({ solved: {}, reviews: {} });
});

describe("QuestionExplorer", () => {
  it("lists every question with a progress bar", () => {
    render(<QuestionExplorer questions={entries} />);
    expect(screen.getByTestId("question-count")).toHaveTextContent(`${TOTAL} of ${TOTAL}`);
    expect(screen.getByRole("progressbar", { name: "Questions solved" })).toHaveAttribute("aria-valuenow", "0");
    const list = within(screen.getByTestId("question-list"));
    expect(list.getAllByRole("link")).toHaveLength(TOTAL);
    const links = list.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(new Set(links).size).toBe(TOTAL);
    expect(links).toContain("/interview/two-sum-hash-map");
  });

  it("filters by topic, difficulty, type and visualization, and combines filters", async () => {
    const user = userEvent.setup();
    render(<QuestionExplorer questions={entries} />);

    await user.click(screen.getByRole("button", { name: "Sorting" }));
    expect(screen.getByTestId("question-count")).toHaveTextContent(`${count((q) => q.topic === "sorting")} of ${TOTAL}`);

    await user.click(screen.getByRole("button", { name: "Hard" }));
    const hardSorting = count((q) => q.topic === "sorting" && q.difficulty === "hard");
    expect(screen.getByTestId("question-count")).toHaveTextContent(`${hardSorting} of ${TOTAL}`);
    expect(screen.getByRole("link", { name: /Count Inversions/ })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    await user.click(screen.getByRole("button", { name: "Concept" }));
    expect(screen.getByTestId("question-count")).toHaveTextContent(`${count((q) => q.kind === "concept")} of ${TOTAL}`);

    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    await user.click(screen.getByRole("button", { name: /Has a visualization/ }));
    expect(screen.getByTestId("question-count")).toHaveTextContent(`${count((q) => q.hasVisualizer)} of ${TOTAL}`);
    expect(screen.getByRole("link", { name: /Merge Intervals/ })).toBeInTheDocument(); // every question now has one
    expect(count((q) => q.hasVisualizer)).toBe(TOTAL);
  });

  it("searches titles, patterns and topics, and shows an empty state", async () => {
    const user = userEvent.setup();
    render(<QuestionExplorer questions={entries} />);
    await user.type(screen.getByRole("searchbox", { name: /search questions/i }), "monotonic deque window");
    expect(screen.getByTestId("question-count")).toHaveTextContent(`1 of ${TOTAL}`);
    expect(screen.getByRole("link", { name: /Sliding Window Maximum/ })).toBeInTheDocument();
    await user.clear(screen.getByRole("searchbox"));
    await user.type(screen.getByRole("searchbox"), "qwertyuiop");
    expect(screen.getByRole("heading", { name: /no questions match/i })).toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: /clear filters/i })[0]);
    expect(screen.getByTestId("question-count")).toHaveTextContent(`${TOTAL} of ${TOTAL}`);
  });

  it("reflects saved progress", () => {
    useProgressStore.setState({ solved: { "two-sum-hash-map": true, "sort-colors": true } });
    render(<QuestionExplorer questions={entries} />);
    expect(screen.getByTestId("progress-label")).toHaveTextContent(`2 / ${TOTAL} solved`);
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

describe("spaced repetition UI", () => {
  const DAY = 24 * 60 * 60 * 1000;

  it("marking solved schedules a review that appears as not due yet", async () => {
    const user = userEvent.setup();
    render(
      <>
        <SolvedToggle slug="sort-colors" />
        <ReviewButtons slug="sort-colors" />
      </>,
    );
    expect(screen.queryByTestId("review-box")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /mark as solved/i }));
    expect(screen.getByTestId("review-box")).toHaveTextContent(/next review in 1 day/i);
    expect(useProgressStore.getState().reviews["sort-colors"].stage).toBe(0);
  });

  it("a due question can be marked remembered (moves up the ladder) or forgotten (resets)", async () => {
    const user = userEvent.setup();
    useProgressStore.setState({
      solved: { "sort-colors": true },
      reviews: { "sort-colors": { stage: 2, due: Date.now() - DAY, last: Date.now() - 8 * DAY } },
    });
    render(<ReviewButtons slug="sort-colors" />);
    await user.click(screen.getByRole("button", { name: /remembered/i }));
    expect(useProgressStore.getState().reviews["sort-colors"].stage).toBe(3);
    expect(screen.getByTestId("review-box")).toHaveTextContent(/next review in 14 days/i);

    useProgressStore.setState({
      reviews: { "sort-colors": { stage: 3, due: Date.now() - DAY, last: Date.now() - 15 * DAY } },
    });
    await user.click(await screen.findByRole("button", { name: /forgot/i }));
    expect(useProgressStore.getState().reviews["sort-colors"].stage).toBe(0);
  });

  it("the revisit panel lists due questions first, then unsolved ones, at most 5", () => {
    useProgressStore.setState({
      solved: { "merge-sort": true, "sort-colors": true },
      reviews: { "sort-colors": { stage: 1, due: Date.now() - DAY, last: Date.now() - 4 * DAY } },
    });
    render(<RevisitPanel questions={entries} />);
    const links = within(screen.getByTestId("revisit-panel")).getAllByRole("link");
    expect(links).toHaveLength(5);
    expect(links[0]).toHaveAttribute("href", "/interview/sort-colors");
    expect(links[0]).toHaveTextContent(/due for review/i);
    expect(links[1]).toHaveTextContent(/not solved yet/i);
  });

  it("migrates version-1 saved progress (no reviews) without losing solved marks", async () => {
    localStorage.setItem(
      "algomotion:progress",
      JSON.stringify({ state: { solved: { "sort-colors": true } }, version: 1 }),
    );
    await act(async () => {
      await useProgressStore.persist.rehydrate();
    });
    expect(useProgressStore.getState().solved).toEqual({ "sort-colors": true });
    expect(useProgressStore.getState().reviews).toEqual({});
  });
});
