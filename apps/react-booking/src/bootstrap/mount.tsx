import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";

import { ReservationsProvider } from "../screens";
import { mutations, queries } from "./dependencies";
import { queryClient } from "./query-client";
import { router } from "./router";

// Composition root: start the dev-only mock worker, then wire the providers and
// mount. Keeping this in bootstrap lets main.tsx stay a thin entry so the `app`
// boundary element never imports screens or a framework directly.
export async function mount(rootElement: HTMLElement): Promise<void> {
  // The sanctioned mock path. Dev talks to the Hono server through the Vite
  // proxy by default; VITE_USE_MOCK=1 serves MSW from the app shell instead
  // (#28). Production builds never see msw.
  if (import.meta.env.DEV && import.meta.env.VITE_USE_MOCK) {
    const { worker } = await import("@repo/mock-api/browser");
    await worker.start({ onUnhandledRequest: "bypass" });
  }

  createRoot(rootElement).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <ReservationsProvider queries={queries} mutations={mutations}>
          <RouterProvider router={router} />
        </ReservationsProvider>
      </QueryClientProvider>
    </StrictMode>,
  );
}
