import { stayNights, stayTotal } from "../domain/booking-snapshot.js";
import { canCancel } from "../domain/reservation.js";
import type { Reservation } from "../domain/reservation.js";
import { formatDay, formatMoney, formatNights, formatStayDates } from "./formatting.js";
import { reservationDetailPath } from "./routes.js";
import { reservationStatusDisplay, type StatusDisplay } from "./status-display.js";

// Domain → view-model props for the framework-dumb ui-* components, seam 2
// (§10). Both the admin table row and the detail / confirmation view read from
// the FROZEN snapshot — never a live catalog join (ADR 0007) — and derive the
// stay total from the frozen nightly rate (ADR 0008), never a stored total.

export interface ReservationRowProps {
  reference: string;
  guestName: string;
  hotelName: string;
  locationLabel: string;
  stayDates: string;
  status: StatusDisplay;
  total: string;
  detailsHref: string;
}

export function reservationToRowProps(
  reservation: Reservation,
): ReservationRowProps {
  const { snapshot } = reservation;
  return {
    reference: reservation.reference,
    guestName: snapshot.leadGuest.fullName,
    hotelName: snapshot.hotelName,
    locationLabel: `${snapshot.hotelLocation.city} · ${snapshot.hotelLocation.country}`,
    stayDates: formatStayDates(snapshot.tripContext),
    status: reservationStatusDisplay[reservation.status],
    total: formatMoney(stayTotal(snapshot)),
    detailsHref: reservationDetailPath(reservation.id),
  };
}

export interface CancellationDisplay {
  reason: string;
  cancelledOn: string; // "Jul 2" — the calendar day the admin cancelled
}

export interface ReservationDetailProps {
  reference: string;
  status: StatusDisplay;
  hotelName: string;
  locationLabel: string;
  roomTypeName: string;
  bedConfig: string;
  stayDates: string;
  nights: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  pricePerNight: string;
  total: string;
  // The cancel policy, surfaced from the domain (never re-derived in a screen):
  // true iff the admin may still cancel. A cancelled reservation is false and
  // shows its cancellation block instead of a cancel affordance.
  canCancel: boolean;
  cancellation: CancellationDisplay | null;
}

export function reservationToDetailProps(
  reservation: Reservation,
): ReservationDetailProps {
  const { snapshot } = reservation;
  return {
    reference: reservation.reference,
    status: reservationStatusDisplay[reservation.status],
    hotelName: snapshot.hotelName,
    locationLabel: `${snapshot.hotelLocation.city} · ${snapshot.hotelLocation.country}`,
    roomTypeName: snapshot.roomTypeName,
    bedConfig: snapshot.bedConfig,
    stayDates: formatStayDates(snapshot.tripContext),
    nights: formatNights(stayNights(snapshot.tripContext)),
    guestName: snapshot.leadGuest.fullName,
    guestEmail: snapshot.leadGuest.email,
    guestPhone: snapshot.leadGuest.phone,
    pricePerNight: formatMoney(snapshot.pricePerNight),
    total: formatMoney(stayTotal(snapshot)),
    canCancel: canCancel(reservation),
    cancellation: reservation.cancellation
      ? {
          reason: reservation.cancellation.reason,
          cancelledOn: formatDay(reservation.cancellation.cancelledAt),
        }
      : null,
  };
}
