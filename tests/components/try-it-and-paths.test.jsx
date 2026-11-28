import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TryIt, starterFor } from "@/components/interview/try-it";
import { PathDays, PathCount } from "@/components/interview/path-progress";
import { useDraftStore } from "@/stores/draft-store";
import { useProgressStore } from "@/stores/progress-store";
import { STUDY_PATHS } from "@/data/interview/paths";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const REFERENCE = "function solve(nums, target) {\n  return 0;\n}";
const TESTS = [
  { args: [[1, 2, 3], 5], expected: [1, 2] },
  { args: [[4, 5], 9], expected: [0, 1] },
];
const ok = (value) => ({ ok: true, value, ms: 0.5, logs: [] });

beforeEach(() => {
  localStorage.clear();
  useDraftStore.setState({ drafts: {} });
  useProgressStore.setState({ solved: {}, reviews: {} });
});

describe("starterFor", () => {
  it("keeps the reference signature", () => {
    expect(starterFor(REFERENCE)).toContain("function solve(nums, target)");
  });
});

describe("TryIt", () => {
  it("runs the tests through the sandbox runner and reports pass/fail per case", async () => {
    const user = userEvent.setup();
    const runner = vi.fn().mockResolvedValue({ status: "ok", results: [ok([1, 2]), ok([9, 9])] });
    render(<TryIt slug="two-sum-ii-sorted" referenceCode={REFERENCE} tests={TESTS} links={[]} runner={runner} />);
    await user.click(screen.getByRole("button", { name: /run 2 tests/i }));

    expect(runner).toHaveBeenCalledTimes(1);
    expect(runner.mock.calls[0][0].cases).toEqual([{ args: [[1, 2, 3], 5] }, { args: [[4, 5], 9] }]);
    const results = within(screen.getByTestId("try-it-results"));
    expect(await results.findByText(/1 \/ 2 tests passed/)).toBeInTheDocument();
    expect(results.getAllByRole("listitem").map((li) => li.getAttribute("data-pass"))).toEqual(["true", "false"]);
  });

  it("shows a timeout, a compile error and a sandbox failure distinctly", async () => {
    const user = userEvent.setup();
    const runner = vi
      .fn()
      .mockResolvedValueOnce({ status: "timeout", timeoutMs: 3000 })
      .mockResolvedValueOnce({ status: "compile-error", message: "Unexpected token" })
      .mockResolvedValueOnce({ status: "error", message: "Worker blocked" });
    render(<TryIt slug="x" referenceCode={REFERENCE} tests={TESTS} runner={runner} />);
    const run = screen.getByRole("button", { name: /run 2 tests/i });
    await user.click(run);
    expect(await screen.findByText(/time limit exceeded \(3s\)/i)).toBeInTheDocument();
    await user.click(run);
    expect(await screen.findByText(/didn't compile/i)).toBeInTheDocument();
    expect(screen.getByText("Unexpected token")).toBeInTheDocument();
    await user.click(run);
    expect(await screen.findByText(/couldn't run your code/i)).toBeInTheDocument();
  });

  it("runs on custom input, rejects non-array JSON, and offers a mapped visualizer link", async () => {
    const user = userEvent.setup();
    const runner = vi.fn().mockResolvedValue({ status: "ok", results: [ok([0, 1])] });
    render(
      <TryIt
        slug="x"
        referenceCode={REFERENCE}
        tests={TESTS}
        links={[{ slug: "two-sum-sorted", name: "Two Sum (sorted)", input: "array-target" }]}
        runner={runner}
      />,
    );
    const input = screen.getByLabelText(/try your own input/i);
    await user.clear(input);
    await user.type(input, "oops");
    await user.click(screen.getByRole("button", { name: /run on my input/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/json array/i);
    expect(runner).not.toHaveBeenCalled();

    await user.clear(input);
    await user.click(input);
    await user.paste("[[2, 4, 6], 10]");
    await user.click(screen.getByRole("button", { name: /run on my input/i }));
    expect(await screen.findByTestId("custom-result")).toHaveTextContent("[0,1]");
    const link = screen.getByRole("link", { name: /watch this input in two sum/i });
    expect(link.getAttribute("href")).toMatch(/^\/algorithms\/two-sum-sorted\?input=/);
  });

  it("saves the draft, and reset / insert-reference / undo restore it", async () => {
    const user = userEvent.setup();
    render(<TryIt slug="q1" referenceCode={REFERENCE} tests={TESTS} runner={vi.fn()} />);
    const editor = screen.getByLabelText(/your solution/i);
    await user.click(editor);
    await user.paste("// mine\n");
    expect(useDraftStore.getState().drafts.q1).toContain("// mine");
    await user.click(screen.getByRole("button", { name: /insert reference solution/i }));
    expect(editor).toHaveValue(REFERENCE);
    await user.click(screen.getByRole("button", { name: /undo/i }));
    expect(editor.value).toContain("// mine");
    await user.click(screen.getByRole("button", { name: /reset to starter/i }));
    expect(editor.value).toBe(starterFor(REFERENCE));
  });
});

describe("PathDays", () => {
  const path = STUDY_PATHS[0];
  const titles = Object.fromEntries(
    path.days.flatMap((d) => d.questions).map((slug) => [slug, { title: `Title ${slug}`, difficulty: "easy" }]),
  );

  it("lists every day and question with solved marks and counts", () => {
    useProgressStore.setState({ solved: { [path.days[0].questions[0]]: true }, reviews: {} });
    render(
      <>
        <PathCount slugs={path.days.flatMap((d) => d.questions)} />
        <PathDays days={path.days} titles={titles} />
      </>,
    );
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(path.days.length);
    expect(screen.getByTestId("path-count")).toHaveTextContent(/^1 \/ \d+ solved$/);
    expect(screen.getAllByLabelText("Solved")).toHaveLength(1);
    expect(screen.getByRole("link", { name: new RegExp(`Title ${path.days[0].questions[0]}`) })).toHaveAttribute(
      "href",
      `/interview/${path.days[0].questions[0]}`,
    );
  });
});
