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
  // (#28). The static demo build (VITE_DEMO=1) has no server, so it ships the
  // worker too. Other production builds never see msw: the branch is dead
  // code and the dynamic import is dropped.
  if (
    (import.meta.env.DEV && import.meta.env.VITE_USE_MOCK) ||
    import.meta.env.VITE_DEMO
  ) {
    const { worker } = await import("@repo/mock-api/browser");
    await worker.start({
      serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
      onUnhandledRequest: "bypass",
      quiet: !import.meta.env.DEV,
    });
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
