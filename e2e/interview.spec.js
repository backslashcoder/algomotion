import { test, expect } from "@playwright/test";
import { QUESTIONS } from "../data/interview";

const TOTAL = QUESTIONS.length;

const count = (page) => page.getByTestId("question-count");

test.describe("interview prep", () => {
  test("browse, filter and open a question from the header", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Interview prep", exact: true }).first().click();
    await expect(page).toHaveURL(/\/interview$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(`${TOTAL} classic questions`);
    await expect(count(page)).toHaveText(`${TOTAL} of ${TOTAL} questions`);

    await page.getByRole("button", { name: "Graphs & BFS" }).click();
    await expect(count(page)).toHaveText(`8 of ${TOTAL} questions`);
    await page.getByRole("button", { name: "Hard", exact: true }).click();
    await expect(count(page)).toHaveText(`1 of ${TOTAL} questions`);
    await page.getByRole("link", { name: /Word Ladder/ }).click();
    await expect(page).toHaveURL(/\/interview\/word-ladder$/);
    await expect(page.getByRole("heading", { level: 1, name: "Word Ladder" })).toBeVisible();
  });

  test("search and empty state", async ({ page }) => {
    await page.goto("/interview");
    await page.getByRole("searchbox", { name: /search questions/i }).fill("rotated");
    await expect(count(page)).toHaveText(`2 of ${TOTAL} questions`);
    await page.getByRole("searchbox").fill("zzzzzz");
    await expect(page.getByRole("heading", { name: /no questions match/i })).toBeVisible();
    await page.getByRole("button", { name: /^clear filters$/i }).last().click();
    await expect(count(page)).toHaveText(`${TOTAL} of ${TOTAL} questions`);
  });

  test("a coding question: hints one at a time, approach, solution, copy", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/interview/maximum-subarray");
    await expect(page.getByRole("heading", { level: 1, name: "Maximum Subarray" })).toBeVisible();
    await expect(page.getByText("Example 1")).toBeVisible();

    // hints are hidden until requested, one at a time
    await expect(page.getByText("Hint 1")).toHaveCount(0);
    await page.getByRole("button", { name: /show a hint/i }).click();
    await expect(page.getByText("Hint 1")).toBeVisible();
    await expect(page.getByText("Hint 2")).toHaveCount(0);
    await page.getByRole("button", { name: /next hint/i }).click();
    await page.getByRole("button", { name: /next hint/i }).click();
    await expect(page.getByText("Hint 3")).toBeVisible();
    await expect(page.getByText(/that’s every hint/i)).toBeVisible();

    // approach and solution are collapsed until opened
    const approach = page.locator("details", { hasText: "Show the approach" });
    await expect(approach).not.toHaveAttribute("open", "");
    await approach.locator("summary").click();
    await expect(approach).toContainText("O(n)");
    const solution = page.locator("details", { hasText: "Show the JavaScript solution" });
    await solution.locator("summary").click();
    await expect(solution.locator("pre")).toContainText("function solve(nums)");
    await solution.getByRole("button", { name: "Copy code" }).click();
    await expect(solution.getByText("Copied")).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("function solve(nums)");

    await expect(page.getByRole("heading", { name: "Common pitfalls" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Follow-up questions" })).toBeVisible();
  });

  test("a concept question shows the short answer and no hints", async ({ page }) => {
    await page.goto("/interview/sort-stability");
    await expect(page.getByRole("heading", { name: "Short answer" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Key points" })).toBeVisible();
    await expect(page.getByRole("button", { name: /show a hint/i })).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Merge Sort/ }).first()).toBeVisible();
  });

  test("a question links to its visualization and the algorithm page links back", async ({ page }) => {
    await page.goto("/interview/first-last-position");
    await page.getByRole("main").getByRole("link", { name: /Lower Bound/ }).click();
    await expect(page).toHaveURL(/\/algorithms\/lower-bound$/);
    await expect(page.getByTestId("step-counter")).toContainText("Step 1 /");

    const related = page.getByRole("region", { name: "Interview questions that use this" });
    await expect(related.getByRole("link", { name: /Search Insert Position/ })).toBeVisible();
    await related.getByRole("link", { name: /Find First and Last Position/ }).click();
    await expect(page).toHaveURL(/\/interview\/first-last-position$/);
  });

  test("every question links to a visualization (including Merge Intervals)", async ({ page }) => {
    await page.goto("/interview/merge-intervals");
    await page.getByRole("main").getByRole("link", { name: /Merge Intervals/ }).first().click();
    await expect(page).toHaveURL(/\/algorithms\/merge-intervals$/);
    await expect(page.getByRole("region", { name: "Interview questions that use this" })).toBeVisible();
  });

  test("marking solved updates the list and survives a reload", async ({ page }) => {
    await page.goto("/interview/sort-colors");
    await page.getByRole("button", { name: "Mark as solved" }).click();
    await expect(page.getByRole("button", { name: "Solved" })).toHaveAttribute("aria-pressed", "true");

    await page.goto("/interview");
    await expect(page.getByTestId("progress-label")).toHaveText(`1 / ${TOTAL} solved`);
    await expect(page.getByLabel("Solved", { exact: true })).toHaveCount(1);

    await page.reload();
    await expect(page.getByTestId("progress-label")).toHaveText(`1 / ${TOTAL} solved`);
    await page.goto("/interview/sort-colors");
    await expect(page.getByRole("button", { name: "Solved" })).toBeVisible();
    await page.getByRole("button", { name: "Solved" }).click();
    await page.goto("/interview");
    await expect(page.getByTestId("progress-label")).toHaveText(`0 / ${TOTAL} solved`);
  });

  test("previous / next navigation and 404", async ({ page }) => {
    await page.goto("/interview/simple-sorts-compare");
    await expect(page.getByRole("link", { name: /Previous/ })).toHaveCount(0);
    await page.getByRole("link", { name: /Next/ }).click();
    await expect(page).toHaveURL(/\/interview\/sort-stability$/);
    await page.getByRole("link", { name: /Previous/ }).click();
    await expect(page).toHaveURL(/\/interview\/simple-sorts-compare$/);

    const response = await page.goto("/interview/not-a-question");
    expect(response.status()).toBe(404);
  });

  test("landing page promotes the interview section", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Start practising" }).click();
    await expect(page).toHaveURL(/\/interview$/);
  });

  test("mobile: list and detail pages do not overflow horizontally", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const path of ["/interview", "/interview/count-inversions", "/interview/sort-stability"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(1);
    }
    await page.goto("/");
    const header = await page.locator("header").boundingBox();
    expect(header.height).toBeLessThan(70);
    await expect(page.getByRole("link", { name: "Interview prep", exact: true }).first()).toBeVisible();
  });
});
