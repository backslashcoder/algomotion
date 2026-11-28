import { test, expect } from "@playwright/test";

const counter = (page) => page.getByTestId("step-counter");

async function openWorkspace(page, slug) {
  await page.goto(`/algorithms/${slug}`);
  await expect(counter(page)).toContainText("Step 1 /");
}

async function toEnd(page) {
  await page.getByRole("slider", { name: "Step timeline" }).focus();
  await page.keyboard.press("End");
}

test.describe("stacks, queues and hashing", () => {
  test("Two Sum (hash map) fills a visible map and finds the pair", async ({ page }) => {
    await openWorkspace(page, "two-sum-hash-map");
    const panels = page.getByTestId("structure-panels");
    await expect(panels).toContainText("empty so far");
    for (let i = 0; i < 4; i += 1) await page.getByRole("button", { name: "Next step" }).click();
    await expect(panels.locator("[data-panel-item]").first()).toBeVisible();
    await toEnd(page);
    await expect(page.getByTestId("explanation")).toContainText("Done after");
    await expect(page.getByTestId("explanation")).toContainText("(3, 4)");
  });

  test("Subarray Sum Equals K lists the matching subarrays", async ({ page }) => {
    await openWorkspace(page, "subarray-sum-equals-k");
    await toEnd(page);
    await expect(page.getByTestId("explanation")).toContainText("4 subarrays sum to 7");
    await expect(page.getByTestId("structure-panels").getByRole("list", { name: "Subarrays that sum to k" })).toBeVisible();
  });

  test("Next Greater Element shows the stack and the result row", async ({ page }) => {
    await openWorkspace(page, "next-greater-element");
    for (let i = 0; i < 6; i += 1) await page.getByRole("button", { name: "Next step" }).click();
    await expect(page.getByRole("region", { name: /Stack of indices/ })).toBeVisible();
    await toEnd(page);
    await expect(page.getByTestId("explanation")).toContainText("[5, 25, 25, -1, 8, -1, -1]");
  });

  test("Valid Parentheses uses the text field editor and reports invalid strings", async ({ page }) => {
    await openWorkspace(page, "valid-parentheses");
    await toEnd(page);
    await expect(page.getByTestId("explanation")).toContainText("Valid: every bracket was matched");

    await page.getByRole("button", { name: "Wrong order" }).click();
    await toEnd(page);
    await expect(page.getByTestId("explanation")).toContainText("Invalid: ([)] is not balanced");

    await page.getByRole("textbox", { name: "Brackets" }).fill("(a)");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByTestId("input-panel").getByRole("alert")).toContainText("Only the characters");
    await page.getByRole("textbox", { name: "Brackets" }).fill("");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByTestId("input-panel").getByRole("alert")).toContainText("at least one bracket");
  });

  test("Sliding Window Maximum shows the deque and window maxima", async ({ page }) => {
    await openWorkspace(page, "sliding-window-maximum");
    for (let i = 0; i < 5; i += 1) await page.getByRole("button", { name: "Next step" }).click();
    await expect(page.getByRole("region", { name: /Deque of indices/ })).toBeVisible();
    await toEnd(page);
    await expect(page.getByTestId("explanation")).toContainText("[3, 3, 5, 5, 6, 7]");
  });

  test("Rotate Array performs three reversals", async ({ page }) => {
    await openWorkspace(page, "rotate-array");
    await toEnd(page);
    await expect(page.getByTestId("explanation")).toContainText("Rotated right by 3: [5, 6, 7, 1, 2, 3, 4]");
    await expect(page.locator("[data-metric='reversals']")).toHaveText("3");
    await page.getByLabel("Rotate right by k").fill("12");
    await page.getByRole("button", { name: "Apply" }).click();
    await toEnd(page);
    await expect(page.getByTestId("explanation")).toContainText("Rotated right by 5");
  });

  test("Product of Array Except Self computes both passes", async ({ page }) => {
    await openWorkspace(page, "product-except-self");
    await toEnd(page);
    await expect(page.getByTestId("explanation")).toContainText("[24, 12, 8, 6]");
    await expect(page.locator("[data-metric='passes']")).toHaveText("2");
  });

  test("the new category and techniques appear in the library", async ({ page }) => {
    await page.goto("/algorithms");
    await page.getByRole("button", { name: "Stacks, queues & hashing" }).click();
    await expect(page.getByRole("main").getByRole("link", { name: /Valid Parentheses/ })).toBeVisible();
    await page.getByRole("button", { name: "Hashing", exact: true }).click();
    await expect(page.getByRole("main").getByRole("link", { name: /Two Sum \(Hash Map\)/ })).toBeVisible();
  });

  test("interview questions link to the new visualizations", async ({ page }) => {
    await page.goto("/interview/subarray-sum-equals-k");
    await page.getByRole("main").getByRole("link", { name: /Subarray Sum Equals K/ }).first().click();
    await expect(page).toHaveURL(/\/algorithms\/subarray-sum-equals-k$/);
    await expect(page.getByRole("region", { name: "Interview questions that use this" })).toBeVisible();
  });
});
