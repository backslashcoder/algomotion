import { test, expect } from "@playwright/test";

const counter = (page) => page.getByTestId("step-counter");
const explanation = (page) => page.getByTestId("explanation");
const panel = (page) => page.getByTestId("input-panel");

async function openWorkspace(page, slug) {
  await page.goto(`/algorithms/${slug}`);
  await expect(counter(page)).toContainText("Step 1 /");
}

async function toEnd(page) {
  await page.getByRole("slider", { name: "Step timeline" }).focus();
  await page.keyboard.press("End");
}

test.describe("recursion, memoization and dynamic programming", () => {
  test("Fibonacci naive recursion grows a call tree and call stack", async ({ page }) => {
    await openWorkspace(page, "fibonacci-recursion");
    for (let i = 0; i < 10; i += 1) await page.getByRole("button", { name: "Next step" }).click();
    await expect(page.getByRole("region", { name: "Call stack" })).toBeVisible();
    await toEnd(page);
    await expect(explanation(page)).toContainText("fib(5) = 5, using 15 calls");
    await expect(page.getByTestId("stage").locator("[data-node]")).toHaveCount(15);
    await expect(page.locator("[data-metric='calls']")).toHaveText("15");
  });

  test("Fibonacci with memoization uses far fewer calls and fills the memo table", async ({ page }) => {
    await openWorkspace(page, "fibonacci-memoization");
    await toEnd(page);
    await expect(explanation(page)).toContainText("fib(8) = 21, using 15 calls (plain recursion would need 67)");
    await expect(page.getByRole("list", { name: /Memo table/ })).toContainText("fib(8)");
    await expect(page.locator("[data-metric='cacheHits']")).toHaveText("5");
    await page.getByLabel(/^n \(0 to 10\)/).fill("11");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(panel(page).getByRole("alert")).toContainText("from 0 to 10");
  });

  test("Knapsack fills a table, highlights what it reads, and traces back the chosen items", async ({ page }) => {
    await openWorkspace(page, "knapsack-01");
    const table = page.getByTestId("stage").getByRole("table");
    await expect(table).toBeVisible();
    await page.getByRole("button", { name: "Next step" }).click();
    await expect(table.locator("[data-state='active']")).toHaveCount(1);
    await expect(table.locator("[data-state='reading']").first()).toBeVisible();
    await toEnd(page);
    await expect(explanation(page)).toContainText("take item 2, item 4");
    await expect(table.locator("[data-state='path']").first()).toBeVisible();

    await page.getByRole("button", { name: "Greedy fails" }).click();
    await toEnd(page);
    await expect(explanation(page)).toContainText("total value of 22");

    await page.getByLabel("Item values").fill("1, 2");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(panel(page).getByRole("alert")).toContainText("exactly one value for every weight");
  });

  test("LCS finds the subsequence and explains the traceback", async ({ page }) => {
    await openWorkspace(page, "longest-common-subsequence");
    await toEnd(page);
    await expect(explanation(page)).toContainText("length 4");
    await page.getByRole("button", { name: "Shared letters" }).click();
    await toEnd(page);
    await expect(explanation(page)).toContainText('"GTAB"');
    await page.getByLabel("First string").fill("hello world!");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(panel(page).getByRole("alert")).toContainText(/at most 8|only letters and digits/);
  });

  test("Edit Distance lists the edit operations", async ({ page }) => {
    await openWorkspace(page, "edit-distance");
    await toEnd(page);
    await expect(explanation(page)).toContainText('"kitten" becomes "sitting" with 3 edits');
    await expect(page.getByRole("list", { name: /Edit operations/ })).toContainText("insert g");
  });

  test("N-Queens shows the board, attacks, backtracking and the solutions list", async ({ page }) => {
    await openWorkspace(page, "n-queens");
    const board = page.getByTestId("stage").getByRole("img");
    await expect(board).toHaveAccessibleName(/4 by 4 board/);
    for (let i = 0; i < 12; i += 1) await page.getByRole("button", { name: "Next step" }).click();
    await expect(page.getByTestId("stage").locator("[data-queen]").first()).toBeVisible();
    await toEnd(page);
    await expect(explanation(page)).toContainText("2 solutions found");
    await expect(page.getByRole("list", { name: /Solutions found/ })).toContainText("[2, 4, 1, 3]");

    await page.getByRole("button", { name: "N = 6 (first)" }).click();
    await toEnd(page);
    await expect(explanation(page)).toContainText("1 solution found (stopped at the first)");

    await page.getByLabel(/Board size N/).fill("9");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(panel(page).getByRole("alert")).toContainText("from 4 to 6");
  });

  test("the new categories and techniques are in the library", async ({ page }) => {
    await page.goto("/algorithms");
    await page.getByRole("button", { name: "Dynamic programming", exact: true }).first().click();
    await expect(page.getByRole("main").getByRole("link", { name: /0\/1 Knapsack/ })).toBeVisible();
    await page.getByRole("button", { name: "Any", exact: true }).first().click();
    await page.getByRole("button", { name: "Recursion & backtracking" }).click();
    await expect(page.getByRole("main").getByRole("link", { name: /N-Queens/ })).toBeVisible();
  });
});
