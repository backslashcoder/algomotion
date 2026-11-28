import { test, expect } from "@playwright/test";

const counter = (page) => page.getByTestId("step-counter");
const explanation = (page) => page.getByTestId("explanation");

async function toEnd(page) {
  await page.getByRole("slider", { name: "Step timeline" }).focus();
  await page.keyboard.press("End");
}

test.describe("Merge Intervals", () => {
  test("sorts, sweeps and merges with a visible open block", async ({ page }) => {
    await page.goto("/algorithms/merge-intervals");
    await expect(counter(page)).toContainText("Step 1 /");
    const stage = page.getByTestId("stage");
    await expect(stage.locator("[data-interval]")).toHaveCount(5);
    for (let i = 0; i < 4; i += 1) await page.getByRole("button", { name: "Next step" }).click();
    await expect(stage).toContainText("end =");
    await toEnd(page);
    await expect(explanation(page)).toContainText("Done: 3 merged intervals: [1, 6], [8, 12], [15, 18]");
    await expect(stage.locator("[data-merged]")).toHaveCount(3);
  });

  test("touching ranges merge, and bad input is explained", async ({ page }) => {
    await page.goto("/algorithms/merge-intervals");
    await page.getByRole("button", { name: "Touching ranges" }).click();
    await toEnd(page);
    await expect(explanation(page)).toContainText("[1, 5], [7, 9]");
    await page.getByLabel("Intervals [start, end]").fill("[5,2]");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByTestId("input-panel").getByRole("alert")).toContainText("start ≤ end");
    await page.getByLabel("Intervals [start, end]").fill("[1,3] banana");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.getByTestId("input-panel").getByRole("alert")).toContainText("Couldn't read");
  });
});
