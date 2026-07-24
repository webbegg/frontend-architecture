import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";

import { HotelCatalogProvider } from "../screens";
import { queries } from "./dependencies";
import { queryClient } from "./query-client";
import { router } from "./router";

// Composition root: start the dev-only mock worker, then wire the providers and
// mount. Keeping this in bootstrap lets main.tsx stay a thin entry so the `app`
// boundary element never imports screens or a framework directly.
export async function mount(rootElement: HTMLElement): Promise<void> {
  // The sanctioned mock path: dev serves MSW from the app shell; production
  // builds never see msw.
  if (import.meta.env.DEV) {
    const { worker } = await import("@repo/mock-api/browser");
    await worker.start({ onUnhandledRequest: "bypass" });
  }

  createRoot(rootElement).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <HotelCatalogProvider queries={queries}>
          <RouterProvider router={router} />
        </HotelCatalogProvider>
      </QueryClientProvider>
    </StrictMode>,
  );
}
