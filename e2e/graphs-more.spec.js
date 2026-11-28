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

test.describe("more graph algorithms", () => {
  test("DFS shows the recursion stack, discovery/finish times and handles unreachable nodes", async ({ page }) => {
    await openWorkspace(page, "depth-first-search");
    await next(page, 6);
    await expect(page.getByRole("region", { name: /Recursion stack/ })).toBeVisible();
    await toEnd(page);
    await expect(explanation(page)).toContainText("Discovery order: A → B → D → E → C → F → G");
    await expect(page.getByTestId("stage").locator("[data-node='A']")).toContainText("1/14");

    await page.getByRole("button", { name: "Disconnected" }).click();
    await toEnd(page);
    await expect(explanation(page)).toContainText("cannot be reached from A");
  });

  test("DFS reports a cycle via a back edge", async ({ page }) => {
    await openWorkspace(page, "depth-first-search");
    await page.getByRole("button", { name: "Cycles & shortcuts" }).click();
    await toEnd(page);
    await expect(page.locator("[data-metric='backEdges']")).not.toHaveText("0");
  });

  test("Dijkstra relaxes weighted edges, shows the priority queue, and validates weights", async ({ page }) => {
    await openWorkspace(page, "dijkstra");
    await expect(page.getByTestId("stage")).toContainText("14"); // an edge weight is drawn
    await next(page, 5);
    await expect(page.getByRole("region", { name: /Priority queue/ })).toBeVisible();
    await toEnd(page);
    await expect(explanation(page)).toContainText("A=0, B=7, C=9, D=20, E=20, F=11");

    await page.getByRole("button", { name: "Longer path is shorter" }).click();
    await toEnd(page);
    await expect(explanation(page)).toContainText("T=6");

    await page.getByLabel("Edges", { exact: true }).fill("S-A, A-T:3");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(panel(page).getByRole("alert")).toContainText("needs a weight");
    await page.getByLabel("Edges", { exact: true }).fill("S-A:2, A-T:3");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(panel(page).getByRole("alert")).toHaveCount(0);
  });

  test("Dijkstra marks unreachable nodes", async ({ page }) => {
    await openWorkspace(page, "dijkstra");
    await page.getByRole("button", { name: "Unreachable node" }).click();
    await toEnd(page);
    await expect(explanation(page)).toContainText("D cannot be reached");
  });

  test("Topological Sort has no start or directed controls and detects cycles", async ({ page }) => {
    await openWorkspace(page, "topological-sort");
    await expect(page.getByRole("combobox", { name: "Start node" })).toHaveCount(0);
    await expect(page.getByRole("checkbox", { name: "Directed edges" })).toHaveCount(0);
    await next(page, 3);
    await expect(page.getByRole("region", { name: /Queue of nodes with no unmet/ })).toBeVisible();
    await toEnd(page);
    await expect(explanation(page)).toContainText("a valid order is A → B → C → D → E → F");

    await page.getByRole("button", { name: "Contains a cycle" }).click();
    await toEnd(page);
    await expect(explanation(page)).toContainText("Cycle detected: B, C");
  });

  test("Union-Find merges sets, compresses paths and flags redundant unions", async ({ page }) => {
    await openWorkspace(page, "union-find");
    await expect(page.getByRole("region", { name: /parent\[ \]/ })).toBeVisible();
    await toEnd(page);
    await expect(explanation(page)).toContainText("Done: 1 set");
    await page.getByRole("button", { name: "Redundant union" }).click();
    await toEnd(page);
    await expect(page.locator("[data-metric='unions']")).toHaveText("3");
    await expect(page.locator("[data-metric='sets']")).toHaveText("1");

    await page.getByLabel("Unions to perform, in order").fill("[0,99]");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(panel(page).getByRole("alert")).toContainText("from 0 to");
    await page.getByLabel("Unions to perform, in order").fill("0-1 oops");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(panel(page).getByRole("alert")).toContainText("Couldn't read");
  });

  test("graph techniques are listed in the library", async ({ page }) => {
    await page.goto("/algorithms");
    await page.getByRole("button", { name: "Shortest path" }).click();
    await expect(page.getByRole("main").getByRole("link", { name: /Dijkstra/ })).toBeVisible();
    await page.getByRole("button", { name: "Union-Find", exact: true }).click();
    await expect(page.getByRole("main").getByRole("link", { name: /Union-Find/ })).toBeVisible();
  });
});
