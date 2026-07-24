import type { ReservationStatus } from "../domain/reservation.js";

// A semantic tone slot the app-ui badge maps to its own palette recipe — the
// domain status never leaks a color into presentation.
export type StatusTone = "positive" | "muted";

export interface StatusDisplay {
  label: string;
  tone: StatusTone;
}

// Status → badge display, exhaustive over RESERVATION_STATUSES: adding a status
// is a compile error here until its display is defined.
export const reservationStatusDisplay: Record<ReservationStatus, StatusDisplay> =
  {
    confirmed: { label: "Confirmed", tone: "positive" },
    cancelled: { label: "Cancelled", tone: "muted" },
  };
