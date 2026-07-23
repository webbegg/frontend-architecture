import { expect, test } from "@playwright/test";

// §14 scripted manual demo: 3 screens × 2 apps, 1280×800, identical fixture
// data. Nothing is asserted about appearance — a human judges the pairs
// against the parity checklist; the verdict + images go on the acceptance
// issue.
const CRITERIA =
  "destination=Lisbon&checkIn=2026-03-03&checkOut=2026-03-07&adults=2&children=0&rooms=1";

test("capture S1 search form", async ({ page }, testInfo) => {
  await page.goto("/");
  await expect(page.getByText("Find your stay")).toBeVisible();
  await page.screenshot({
    path: `screenshots/${testInfo.project.name}-s1-search.png`,
  });
});

test("capture S2 results", async ({ page }, testInfo) => {
  await page.goto(`/search?${CRITERIA}`);
  await expect(page.getByText("Lisboa Plaza")).toBeVisible();
  await page.screenshot({
    path: `screenshots/${testInfo.project.name}-s2-results.png`,
  });
});

test("capture S3 details", async ({ page }, testInfo) => {
  await page.goto(`/hotels/lisboa-plaza?${CRITERIA}`);
  await expect(page.getByText("Room types")).toBeVisible();
  await page.screenshot({
    path: `screenshots/${testInfo.project.name}-s3-details.png`,
  });
});
