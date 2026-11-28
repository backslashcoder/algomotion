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

async function next(page, times) {
  for (let i = 0; i < times; i += 1) await page.getByRole("button", { name: "Next step" }).click();
}

test.describe("trees and heaps", () => {
  test("BST Insert builds the tree and the sorted view; degenerate input makes a tall tree", async ({ page }) => {
    await openWorkspace(page, "bst-insert");
    await expect(page.getByTestId("stage")).toContainText("The tree is empty");
    await toEnd(page);
    await expect(explanation(page)).toContainText("Done: 8 nodes");
    await expect(page.getByTestId("stage").locator("[data-node]")).toHaveCount(8);
    await expect(page.locator("[data-metric='height']")).toHaveText("4");

    await page.getByRole("button", { name: "Sorted (degenerate)" }).click();
    await toEnd(page);
    await expect(page.locator("[data-metric='height']")).toHaveText("6");
    await expect(explanation(page)).toContainText("10, 20, 30, 40, 50, 60");
  });

  test("BST Insert marks the new node and ignores duplicates", async ({ page }) => {
    await openWorkspace(page, "bst-insert");
    await page.getByLabel("Values (inserted left to right)").fill("5, 3, 5");
    await page.getByRole("button", { name: "Apply" }).click();
    await toEnd(page);
    await expect(explanation(page)).toContainText("Done: 2 nodes");
    await page.getByRole("slider", { name: "Step timeline" }).focus();
    await page.keyboard.press("Home");
    await next(page, 2);
    await expect(page.getByTestId("stage")).toContainText("new");
  });

  test("BST Search finds a value and reports a missing one", async ({ page }) => {
    await openWorkspace(page, "bst-search");
    await toEnd(page);
    await expect(explanation(page)).toContainText("35 is in the tree");
    await page.getByRole("button", { name: "Value missing" }).click();
    await toEnd(page);
    await expect(explanation(page)).toContainText("65 is not in the tree");
    await page.getByLabel("Value to find").fill("abc");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(panel(page).getByRole("alert")).toContainText("Enter a whole number");
  });

  test("BST Delete handles the two-children case with the in-order successor", async ({ page }) => {
    await openWorkspace(page, "bst-delete");
    await page.getByRole("button", { name: "Two children" }).click();
    for (let i = 0; i < 8; i += 1) await page.getByRole("button", { name: "Next step" }).click();
    await expect(page.getByRole("region", { name: "Deletion case" })).toBeVisible();
    await toEnd(page);
    await expect(explanation(page)).toContainText("20, 35, 40, 50, 60, 70, 80");
    await expect(explanation(page)).toContainText("(still sorted)");
    await expect(page.getByTestId("stage").locator("[data-node]")).toHaveCount(7);
  });

  test("Tree Traversals: the order selector changes the output and the call stack is shown", async ({ page }) => {
    await openWorkspace(page, "tree-traversals");
    await toEnd(page);
    await expect(explanation(page)).toContainText("20, 30, 40, 50, 60, 70, 80");
    await page.getByLabel("Traversal order").selectOption("postorder");
    await page.getByRole("button", { name: "Apply" }).click();
    await next(page, 6);
    await expect(page.getByRole("region", { name: "Call stack (recursion)" })).toBeVisible();
    await toEnd(page);
    await expect(explanation(page)).toContainText("postorder order is 20, 40, 30, 60, 80, 70, 50");
  });

  test("Level-Order Traversal uses a queue and visits level by level", async ({ page }) => {
    await openWorkspace(page, "level-order-traversal");
    await next(page, 3);
    await expect(page.getByRole("region", { name: /Queue of nodes/ })).toBeVisible();
    await toEnd(page);
    await expect(explanation(page)).toContainText("50, 30, 70, 20, 40, 60, 80, 35, 65");
  });

  test("Heap Insert, Extract and Sort show the tree and the backing array", async ({ page }) => {
    await openWorkspace(page, "heap-insert");
    await expect(page.getByText("Array (index order)")).toBeVisible();
    await toEnd(page);
    await expect(explanation(page)).toContainText("The largest value, 55, is at the root");

    await openWorkspace(page, "heap-extract-max");
    await toEnd(page);
    await expect(explanation(page)).toContainText("extracted 55, 47, 40");
    await page.getByLabel("How many maximums to extract").fill("99");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(panel(page).getByRole("alert")).toContainText(/Extract between 1 and 8/);

    await openWorkspace(page, "heap-sort");
    await toEnd(page);
    await expect(explanation(page)).toContainText("Sorted: [8, 12, 19, 25, 31, 40, 47, 55]");
  });

  test("trees and heaps are discoverable by category and technique", async ({ page }) => {
    await page.goto("/algorithms");
    await page.getByRole("button", { name: "Trees & heaps" }).click();
    await expect(page.getByRole("main").getByRole("link", { name: /BST Insert/ })).toBeVisible();
    await page.getByRole("button", { name: "Heap", exact: true }).click();
    await expect(page.getByRole("main").getByRole("link", { name: /Max-Heap Insert/ })).toBeVisible();
    await page.getByRole("button", { name: "All", exact: true }).click();
    await expect(page.getByRole("main").getByRole("link", { name: /Heap Sort/ })).toBeVisible(); // sorting + heap
  });

  test("reduced motion draws the final tree immediately (no tweening)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openWorkspace(page, "bst-insert");
    await toEnd(page);
    const box = await page.getByTestId("stage").locator("[data-node]").first().evaluate((el) => el.getAttribute("transform"));
    expect(box).toMatch(/translate\(/);
  });
});
