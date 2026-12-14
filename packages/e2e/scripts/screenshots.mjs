// Regenerates the README screenshots in docs/screenshots (dark theme, seed
// fixtures only — every name, email and hotel is fictional).
//
// Needs both dev servers running on fresh seed data (`VITE_USE_MOCK=1 pnpm dev`
// for MSW, or a freshly started `pnpm dev` on Hono: React admin :5173, Vue
// customer :5174). Run from the repo root:
//
//   pnpm --filter @repo/e2e screenshots
//
// Uses the Playwright-managed Chromium; set PW_CHANNEL=chrome to use an
// installed Google Chrome instead.
import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const REACT = process.env.REACT_URL ?? "http://localhost:5173";
const VUE = process.env.VUE_URL ?? "http://localhost:5174";
const outDir = fileURLToPath(new URL("../../../docs/screenshots/", import.meta.url));
const viewport = { width: 1280, height: 800 };
const trip = "destination=Lisbon&checkIn=2026-03-03&checkOut=2026-03-07";

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch(
  process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {},
);

async function newPage(deviceScaleFactor = 1) {
  const context = await browser.newContext({ viewport, deviceScaleFactor });
  // The design system follows data-theme (no toggle in the apps): force dark.
  // The init script can run before <html> exists, so apply on every ready state.
  await context.addInitScript(() => {
    const apply = () => {
      if (document.documentElement) document.documentElement.dataset.theme = "dark";
    };
    apply();
    document.addEventListener("readystatechange", apply);
    document.addEventListener("DOMContentLoaded", apply);
  });
  return context.newPage();
}

const shot = async (page, name) => {
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: `${outDir}${name}.png` });
};

// --- React backoffice admin -------------------------------------------------
{
  const page = await newPage();
  await page.goto(`${REACT}/reservations`);
  await page.getByText("3 total").waitFor();
  await shot(page, "react-reservations");

  await page.getByRole("link", { name: "BK-LIS-001" }).click();
  await page.getByRole("button", { name: "Cancel reservation" }).waitFor();
  await shot(page, "react-reservation-detail");
  await page.context().close();
}

// --- Vue customer booking ---------------------------------------------------
{
  const page = await newPage();
  await page.goto(VUE);
  await page.getByText("Find your stay").waitFor();
  await page.getByLabel("Destination").fill("Lisbon");
  await page.getByLabel("Check-in").fill("2026-03-03");
  await page.getByLabel("Check-out").fill("2026-03-07");
  await shot(page, "vue-search");

  await page.getByRole("button", { name: "Search" }).click();
  await page.getByRole("link", { name: /Lisboa Plaza/ }).waitFor();
  await shot(page, "vue-results");

  await page.getByRole("link", { name: /Lisboa Plaza/ }).click();
  await page.getByRole("heading", { name: "Room types" }).waitFor();
  await shot(page, "vue-hotel");

  await page.getByRole("button", { name: "Select" }).first().click();
  await page.getByRole("heading", { name: "Complete your booking" }).waitFor();
  await page.getByLabel("Full name").fill("Ana Ferreira");
  await page.getByLabel("Email").fill("ana.ferreira@example.com");
  await page.getByLabel("Phone").fill("+351 912 345 678");
  await shot(page, "vue-booking");
  await page.context().close();
}

// --- Hero: both apps side by side ------------------------------------------
{
  const data = async (name) =>
    `data:image/png;base64,${(await readFile(`${outDir}${name}.png`)).toString("base64")}`;
  const page = await newPage();
  await page.setViewportSize({ width: 1600, height: 560 });
  await page.setContent(`
    <body style="margin:0;background:#0b0f19;font:600 15px system-ui;color:#e5e7eb">
      <div style="display:flex;gap:24px;padding:24px;align-items:flex-start">
        ${[
          ["React 19 · backoffice reservations admin", await data("react-reservations")],
          ["Vue 3.5 · customer booking app", await data("vue-results")],
        ]
          .map(
            ([label, src]) => `
          <figure style="margin:0;flex:1">
            <figcaption style="margin-bottom:10px">${label}</figcaption>
            <img src="${src}" style="width:100%;border-radius:8px;border:1px solid #243049;display:block">
          </figure>`,
          )
          .join("")}
      </div>
      <p style="margin:0;text-align:center;color:#9ca3af;font-weight:400">
        Two frameworks, two businesses, one framework-free domain
      </p>
    </body>`);
  await page.screenshot({ path: `${outDir}hero.png`, fullPage: true });
}

await browser.close();
console.log(`Screenshots written to ${outDir}`);
