import { expect, test } from "@playwright/test";

// §15 row 2 — the skeleton walks: search → results → details rendering known
// fixture content, through route → query → api-client → Zod → MSW → render.
test("search → results → details renders fixture content", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Find your stay")).toBeVisible();

  await page.getByLabel("Destination").fill("Lisbon");
  await page.getByLabel("Check-in").fill("2026-03-03");
  await page.getByLabel("Check-out").fill("2026-03-07");
  // GuestSelector defaults: 2 adults · 0 children · 1 room — left as-is.
  await page.getByRole("button", { name: "Search" }).click();

  // Results: criteria echo header (the visible ADR-0001 echo) + fixture hotels.
  await expect(page).toHaveURL(/\/search\?/);
  await expect(page.getByText("Mar 3 – Mar 7 · 2 adults · 1 room")).toBeVisible();
  await expect(page.getByText("Lisboa Plaza")).toBeVisible();
  await expect(page.getByText("Belém Riverside")).toBeVisible();

  // Whole card is a link; criteria ride along to details.
  await page.getByRole("link", { name: /Lisboa Plaza/ }).click();
  await expect(page).toHaveURL(/\/hotels\/lisboa-plaza\?/);
  await expect(page.getByText("Travessa do Salitre 7", { exact: false })).toBeVisible();
  await expect(page.getByText("Room types")).toBeVisible();
  await expect(page.getByText("Deluxe Double")).toBeVisible();
  await expect(page.getByText("Sleeps 2").first()).toBeVisible();
});

test("zero results renders the empty state", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Destination").fill("berlin");
  await page.getByLabel("Check-in").fill("2026-03-03");
  await page.getByLabel("Check-out").fill("2026-03-07");
  await page.getByRole("button", { name: "Search" }).click();

  await expect(page.getByText(/no hotels/i)).toBeVisible();
});

test("invalid search params redirect to the form", async ({ page }) => {
  await page.goto("/search?destination=x"); // fails the shared schema
  await expect(page).not.toHaveURL(/\/search/);
  await expect(page.getByText("Find your stay")).toBeVisible();
});
