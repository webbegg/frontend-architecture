import { expect, test } from "@playwright/test";

// §15 row 5 — typed errors travel to both UIs as human-readable states.
test("?mock=404 on details renders the not-found flavor", async ({ page }) => {
  await page.goto("/hotels/lisboa-plaza?mock=404");
  await expect(page.getByText("Hotel not found")).toBeVisible();
  await expect(page.getByRole("link", { name: "Go home" })).toBeVisible();
});

test("a real unknown id renders the same not-found state", async ({ page }) => {
  await page.goto("/hotels/no-such-hotel");
  await expect(page.getByText("Hotel not found")).toBeVisible();
});

test("?mock=500 renders the generic failure with Retry", async ({ page }) => {
  await page.goto("/hotels/lisboa-plaza?mock=500");
  await expect(page.getByText("Something went wrong")).toBeVisible();
  await expect(page.getByRole("button", { name: "Retry" })).toBeVisible();
});
