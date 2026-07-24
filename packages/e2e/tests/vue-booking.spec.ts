import { expect, test } from "@playwright/test";

// The customer booking app's own flow (ADR 0009 per-app e2e) — runs only against
// the Vue app. Search, pick a hotel + room, fill the lead guest, confirm — which
// freezes a Booking Snapshot and mints a reservation the admin can later manage.
// Nothing here asserts anything about the React app.

test("create a reservation end to end", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Find your stay")).toBeVisible();

  // Search — GuestSelector defaults (2 adults · 0 children · 1 room) left as-is.
  await page.getByLabel("Destination").fill("Lisbon");
  await page.getByLabel("Check-in").fill("2026-03-03");
  await page.getByLabel("Check-out").fill("2026-03-07");
  await page.getByRole("button", { name: "Search" }).click();

  // Results → a hotel's details (whole card is a link; criteria ride along).
  await expect(page).toHaveURL(/\/search\?/);
  await page.getByRole("link", { name: /Lisboa Plaza/ }).click();
  await expect(page).toHaveURL(/\/hotels\/lisboa-plaza\?/);

  // Details → Select a room. Each card quotes its own per-room nightly rate.
  await expect(page.getByRole("heading", { name: "Room types" })).toBeVisible();
  await expect(page.getByText("Deluxe Double")).toBeVisible();
  await page.getByRole("button", { name: "Select" }).first().click();

  // Booking: order summary + lead-guest form (shared leadGuestDtoSchema).
  await expect(page).toHaveURL(/\/hotels\/lisboa-plaza\/book\//);
  await expect(
    page.getByRole("heading", { name: "Complete your booking" }),
  ).toBeVisible();
  await page.getByLabel("Full name").fill("Ana Ferreira");
  await page.getByLabel("Email").fill("ana.ferreira@example.com");
  await page.getByLabel("Phone").fill("+351 912 345 678");

  // Confirm → the shared confirmation, keyed by the server-minted reservation id.
  await page.getByRole("button", { name: /Confirm booking/ }).click();
  await expect(page).toHaveURL(/\/reservations\/res-/);
  await expect(page.getByText("Your booking is confirmed")).toBeVisible();
  await expect(page.getByText("Ana Ferreira")).toBeVisible();
});

test("booking without dates bounces to the search form", async ({ page }) => {
  // A direct booking link with no Trip Context has no dates to freeze into the
  // snapshot, so the route guard bounces to search (#21's no-dates call).
  await page.goto("/hotels/lisboa-plaza/book/lisboa-plaza-deluxe-double");
  await expect(page).toHaveURL(/\/$|\/(\?|$)/);
  await expect(page.getByText("Find your stay")).toBeVisible();
});
