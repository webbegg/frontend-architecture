import { createApp } from "vue";

import { VueQueryPlugin } from "@tanstack/vue-query";

import { hotelCatalogKey } from "@repo/hotel-catalog/presentation/vue";

import App from "./App.vue";
import { queries } from "./bootstrap/dependencies.js";
import { queryClient } from "./bootstrap/query-client.js";
import { router } from "./bootstrap/router.js";
import "./index.css";

// Sanctioned mock path: the worker is the only MSW surface the app touches.
if (import.meta.env.DEV) {
  const { worker } = await import("@repo/mock-api/browser");
  await worker.start({ onUnhandledRequest: "bypass" });
}

const app = createApp(App);
app.use(router);
app.use(VueQueryPlugin, { queryClient });
app.provide(hotelCatalogKey, { queries });
app.mount("#app");
