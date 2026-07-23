import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";

import { HotelCatalogProvider } from "@repo/hotel-catalog/presentation/react";

import { queries } from "./bootstrap/dependencies";
import { queryClient } from "./bootstrap/query-client";
import { router } from "./bootstrap/router";
import "./index.css";

// The sanctioned mock path: dev serves MSW from the app shell; production
// builds never see msw.
if (import.meta.env.DEV) {
  const { worker } = await import("@repo/mock-api/browser");
  await worker.start({ onUnhandledRequest: "bypass" });
}

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Missing #root element");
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
