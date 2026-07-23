import type { HotelId } from "../../domain/hotel.js";

// Only this context's three routes exist — a global routes module is
// premature (§16.6). Both routers consume these contracts.
export const hotelCatalogRoutes = {
  home: "/",
  search: "/search",
  hotelDetails: "/hotels/:hotelId",
} as const;

export function hotelDetailsPath(id: HotelId): string {
  return `/hotels/${encodeURIComponent(id)}`;
}
