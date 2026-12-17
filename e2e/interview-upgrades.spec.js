import { test, expect } from "@playwright/test";

const openEditor = async (page, slug) => {
  await page.goto(`/interview/${slug}`);
  await page.getByText("Open the editor and run your code against the tests").click();
  return page.getByLabel("Your solution (JavaScript)");
};

test.describe("interview upgrades", () => {
  test("Try it: reference solution passes all tests in a real Web Worker; a wrong one fails", async ({ page }) => {
    const editor = await openEditor(page, "two-sum-ii-sorted");
    await page.getByRole("button", { name: /insert reference solution/i }).click();
    await page.getByRole("button", { name: /^run \d+ tests$/i }).click();
    const results = page.getByTestId("try-it-results");
    await expect(results).toContainText(/(\d+) \/ \1 tests passed/);

    await editor.fill("function solve(numbers, target) { return [0, 0]; }");
    await page.getByRole("button", { name: /^run \d+ tests$/i }).click();
    await expect(results).not.toContainText("Nice work");
    await expect(results.getByRole("img", { name: "Failed" }).first()).toBeVisible();
  });

  test("Try it: an infinite loop is stopped by the time limit and the page stays usable", async ({ page }) => {
    const editor = await openEditor(page, "two-sum-ii-sorted");
    await editor.fill("function solve() { while (true) {} }");
    await page.getByRole("button", { name: /^run \d+ tests$/i }).click();
    await expect(page.getByText(/time limit exceeded/i)).toBeVisible({ timeout: 15_000 });
    // main thread is alive: the editor still takes input and the buttons work
    await editor.fill("function solve() { return 1; }");
    await expect(editor).toHaveValue("function solve() { return 1; }");
    await expect(page.getByRole("button", { name: /^run \d+ tests$/i })).toBeEnabled();
  });

  test("Try it: syntax errors are reported and the draft survives a reload", async ({ page }) => {
    const editor = await openEditor(page, "two-sum-ii-sorted");
    await editor.fill("function solve( {");
    await page.getByRole("button", { name: /^run \d+ tests$/i }).click();
    await expect(page.getByText(/didn't compile/i)).toBeVisible();

    await page.reload();
    await page.getByText("Open the editor and run your code against the tests").click();
    await expect(page.getByLabel("Your solution (JavaScript)")).toHaveValue("function solve( {");
  });

  test("Try it: custom input shows the result and opens the visualizer with that exact input", async ({ page }) => {
    const editor = await openEditor(page, "two-sum-ii-sorted");
    await page.getByRole("button", { name: /insert reference solution/i }).click();
    await expect(editor).toContainText("function solve");
    await page.getByLabel("Try your own input").fill("[[1, 3, 4, 8, 11], 12]");
    await page.getByRole("button", { name: /run on my input/i }).click();
    await expect(page.getByTestId("custom-result")).toContainText("[1,5]");

    await page.getByRole("link", { name: /watch this input in/i }).click();
    await expect(page).toHaveURL(/\/algorithms\/two-sum-sorted\?input=/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByLabel("Sorted array")).toHaveValue(/1,\s*3,\s*4,\s*8,\s*11/);
  });

  test("a tampered ?input= link shows a notice and falls back to the default example", async ({ page }) => {
    await page.goto("/algorithms/two-sum-sorted?input=not-valid!!");
    await expect(page.getByTestId("workspace-notice")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("spaced repetition: solving schedules a review and the list offers a revisit panel", async ({ page }) => {
    await page.goto("/interview/maximum-subarray");
    await page.getByRole("button", { name: /mark as solved/i }).click();
    await expect(page.getByTestId("review-box")).toContainText(/next review in 1 day/i);

    // age the review in storage, as if a day had passed
    await page.evaluate(() => {
      const key = "algomotion:progress";
      const saved = JSON.parse(localStorage.getItem(key));
      saved.state.reviews["maximum-subarray"].due = Date.now() - 1000;
      localStorage.setItem(key, JSON.stringify(saved));
    });
    await page.goto("/interview");
    const panel = page.getByTestId("revisit-panel");
    await expect(panel.getByRole("link").first()).toContainText("Maximum Subarray");
    await expect(panel.getByRole("link").first()).toContainText(/due for review/i);

    await panel.getByRole("link").first().click();
    await page.getByRole("button", { name: /remembered/i }).click();
    await expect(page.getByTestId("review-box")).toContainText(/next review in 3 days/i);
  });

  test("study paths: browse, open the one-week plan and see solved marks", async ({ page }) => {
    await page.goto("/interview");
    await page.getByRole("link", { name: /follow a study path/i }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Study paths" })).toBeVisible();
    await page.getByRole("link", { name: /one-week crash course/i }).click();
    await expect(page).toHaveURL(/\/interview\/paths\/one-week$/);
    await expect(page.locator("main").getByRole("heading", { level: 2 })).toHaveCount(7);

    await page.locator('main a[href="/interview/binary-search-classic"]').click();
    await expect(page).toHaveURL(/\/interview\/binary-search-classic$/);
    await page.getByRole("button", { name: /mark as solved/i }).click();
    await page.goBack();
    await expect(page.getByTestId("path-count")).toContainText(/^1 \/ \d+ solved$/);
  });

  for (const slug of ["running-median", "validate-binary-search-tree", "edit-distance", "largest-rectangle-histogram", "network-delay-time", "redundant-connection"]) {
    test(`new question ${slug}: the reference solution passes every test inside the Worker`, async ({ page }) => {
      await openEditor(page, slug);
      await page.getByRole("button", { name: /insert reference solution/i }).click();
      await page.getByRole("button", { name: /^run \d+ tests$/i }).click();
      await expect(page.getByTestId("try-it-results")).toContainText(/(\d+) \/  tests passed/);
    });
  }
});
