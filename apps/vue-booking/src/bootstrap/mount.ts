import { createApp } from "vue";

import { VueQueryPlugin } from "@tanstack/vue-query";

import { hotelCatalogKey, reservationsKey } from "../screens";
import App from "./App.vue";
import { queries, reservations } from "./dependencies.js";
import { queryClient } from "./query-client.js";
import { router } from "./router.js";

// Composition root: start the dev-only mock worker, then create and mount the
// app. Keeping this in bootstrap lets main.ts stay a thin entry so the `app`
// boundary element never imports screens or a framework directly.
export async function mount(selector: string): Promise<void> {
  // Sanctioned mock path: the worker is the only MSW surface the app touches.
  // Dev talks to the Hono server through the Vite proxy by default;
  // VITE_USE_MOCK=1 serves MSW instead (#28). The static demo build
  // (VITE_DEMO=1) has no server, so it ships the worker too.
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

  const app = createApp(App);
  app.use(router);
  app.use(VueQueryPlugin, { queryClient });
  app.provide(hotelCatalogKey, { queries });
  app.provide(reservationsKey, reservations);
  app.mount(selector);
}
