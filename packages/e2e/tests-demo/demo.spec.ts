import { expect, test, type Page } from "@playwright/test";

// The Pages demo as a visitor sees it: production builds, MSW in the browser,
// every URL under /frontend-architecture/. What can break there and not in dev:
// the worker in a production build, the router base, root-absolute links and
// images, and deep links, which only reach an app through demo/404.html.
const BASE = "/frontend-architecture/";

async function expectImagesLoaded(page: Page) {
  const images = page.locator("main img");
  await expect(images.first()).toBeVisible();
  // Poll: over a real network the images are still loading when they appear.
  await expect
    .poll(() =>
      images.evaluateAll((imgs) =>
        imgs
          .filter((img) => !(img as HTMLImageElement).naturalWidth)
          .map((img) => (img as HTMLImageElement).src),
      ),
    )
    .toEqual([]);
}

test("the landing page links both apps", async ({ page }) => {
  await page.goto(BASE);
  await page.getByRole("link", { name: /Customer booking/ }).click();
  await expect(page).toHaveURL(`${BASE}vue/`);
  await expect(page.getByText("Find your stay")).toBeVisible();

  await page.goto(BASE);
  await page.getByRole("link", { name: /Reservations admin/ }).click();
  await expect(page).toHaveURL(`${BASE}react/reservations`);
  await expect(page.getByText("3 total")).toBeVisible();
});

test("vue: book a stay on the in-browser mock", async ({ page }) => {
  await page.goto(`${BASE}vue/`);
  await page.getByLabel("Destination").fill("Lisbon");
  await page.getByLabel("Check-in").fill("2026-03-03");
  await page.getByLabel("Check-out").fill("2026-03-07");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(new RegExp(`${BASE}vue/search\\?`));
  await expectImagesLoaded(page);

  // Hotel cards are plain links: a full page load of a deep URL, which Pages
  // answers with 404.html, which hands it back to the app.
  await page.getByRole("link", { name: /Lisboa Plaza/ }).click();
  await expect(page).toHaveURL(
    new RegExp(`${BASE}vue/hotels/lisboa-plaza\\?(?!.*redirect=)`),
  );
  await expect(page.getByRole("heading", { name: "Room types" })).toBeVisible();
  await expectImagesLoaded(page);

  await page.getByRole("button", { name: "Select" }).first().click();
  await page.getByLabel("Full name").fill("Ana Ferreira");
  await page.getByLabel("Email").fill("ana.ferreira@example.com");
  await page.getByLabel("Phone").fill("+351 912 345 678");
  await page.getByRole("button", { name: /Confirm booking/ }).click();
  await expect(page).toHaveURL(new RegExp(`${BASE}vue/reservations/res-`));
  await expect(page.getByText("Your booking is confirmed")).toBeVisible();
});

test("react: a deep link opens the reservation, and the nav link returns to the list", async ({
  page,
}) => {
  await page.goto(`${BASE}react/reservations/res-lis-001`);
  await expect(page).toHaveURL(`${BASE}react/reservations/res-lis-001`);
  await expect(
    page.getByRole("heading", { name: "Belém Riverside" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Reservations" }).first().click();
  await expect(page).toHaveURL(`${BASE}react/reservations`);
  await expect(page.getByText("3 total")).toBeVisible();
});
