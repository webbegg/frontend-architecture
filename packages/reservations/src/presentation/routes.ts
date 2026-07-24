import type { ReservationId } from "../domain/reservation.js";

// The reservation-centric routes both apps mount from — the admin its index +
// detail, the customer its post-create confirmation (the same detail view,
// keyed by id). A global routes module stays premature (§16.6); each app mounts
// only the routes it needs. Mirrors hotelCatalogRoutes / hotelDetailsPath.
export const reservationRoutes = {
  list: "/reservations",
  detail: "/reservations/:id",
} as const;

export function reservationDetailPath(id: ReservationId): string {
  return `/reservations/${encodeURIComponent(id)}`;
}
