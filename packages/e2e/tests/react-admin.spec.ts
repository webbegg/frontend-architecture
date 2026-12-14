import { expect, test } from "@playwright/test";

// The backoffice admin's own flow (ADR 0009 per-app e2e) — runs only against the
// React app. List the seeded reservations, drill into one, cancel it, and see
// the cancel reflected. Nothing here asserts anything about the Vue app.
//
// On MSW each test starts on a fresh page, so the worker re-seeds its in-memory
// store (three fixtures: two confirmed, one already cancelled) and the cancel in
// one test never leaks into another. On Hono (E2E_BACKEND=hono) the server
// keeps state across tests, so no assertion here depends on another test's
// cancel: the count stays 3 and res-opo-003 was cancelled in the seed.

test("/ redirects to the reservations list and shows the seeds", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/reservations$/);
  await expect(page.getByRole("heading", { name: "Reservations" })).toBeVisible();
  await expect(page.getByText("3 total")).toBeVisible();

  // References + guests from the three seed fixtures.
  await expect(page.getByRole("link", { name: "BK-LIS-001" })).toBeVisible();
  await expect(page.getByText("Ana Ferreira")).toBeVisible();
  await expect(page.getByRole("link", { name: "BK-BCN-002" })).toBeVisible();
  await expect(page.getByRole("link", { name: "BK-OPO-003" })).toBeVisible();
});

test("drill into a confirmed reservation and cancel it", async ({ page }) => {
  await page.goto("/reservations");

  // Reference is the drill-down handle (client-side link → SPA, so the MSW store
  // survives the cancel that invalidation is meant to surface).
  await page.getByRole("link", { name: "BK-LIS-001" }).click();
  await expect(page).toHaveURL(/\/reservations\/res-lis-001$/);
  await expect(page.getByRole("heading", { name: "Belém Riverside" })).toBeVisible();

  // Confirmed → the inline cancel panel: a reason field gates the button.
  const cancelButton = page.getByRole("button", { name: "Cancel reservation" });
  await expect(cancelButton).toBeVisible();
  await expect(cancelButton).toBeDisabled();
  await page
    .getByPlaceholder("Reason for cancellation")
    .fill("Guest requested a refund");
  await expect(cancelButton).toBeEnabled();
  await cancelButton.click();

  // The cancel round-trips: the panel flips to the recorded cancellation and the
  // affordance is gone (the domain's canCancel is now false).
  await expect(page.getByText("Guest requested a refund")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Cancel reservation" }),
  ).toHaveCount(0);

  // Back on the list (SPA nav, store intact), the row reflects the cancel.
  await page.getByRole("link", { name: "← Reservations" }).click();
  await expect(page).toHaveURL(/\/reservations$/);
  const row = page.getByRole("row").filter({ hasText: "BK-LIS-001" });
  await expect(row.getByText("Cancelled")).toBeVisible();
});

test("an already-cancelled reservation offers no cancel affordance", async ({
  page,
}) => {
  await page.goto("/reservations/res-opo-003");
  await expect(page.getByText("Guest changed travel dates")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Cancel reservation" }),
  ).toHaveCount(0);
});
