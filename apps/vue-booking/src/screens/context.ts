import { inject, provide, type InjectionKey } from "vue";

import type { HotelQueries } from "@repo/hotel-catalog/presentation";

// Seam 3 (§10): screens receive their query layer via provide/inject — the
// Vue twin of the React context. Apps wire it at the composition root.
export interface HotelCatalogContext {
  queries: HotelQueries;
}

export const hotelCatalogKey: InjectionKey<HotelCatalogContext> =
  Symbol("hotel-catalog");

export function provideHotelCatalog(context: HotelCatalogContext): void {
  provide(hotelCatalogKey, context);
}

export function useHotelCatalog(): HotelCatalogContext {
  const context = inject(hotelCatalogKey);
  if (context === undefined) {
    throw new Error(
      "useHotelCatalog requires a hotelCatalogKey provider (app.provide or provideHotelCatalog)",
    );
  }
  return context;
}
