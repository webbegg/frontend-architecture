import { describe, expect, it } from "vitest";

import {
  toHotelId,
  toRoomTypeId,
  type BookingSnapshot,
} from "../domain/booking-snapshot.js";
import { toEmailAddress } from "../domain/lead-guest.js";
import {
  toReservationId,
  toReservationReference,
  type Reservation,
} from "../domain/reservation.js";
import {
  reservationToDetailProps,
  reservationToRowProps,
} from "./prop-mappers.js";

const snapshot: BookingSnapshot = {
  hotelId: toHotelId("belem-riverside"),
  hotelName: "Belém Riverside",
  hotelLocation: { city: "Lisbon", country: "Portugal" },
  roomTypeId: toRoomTypeId("belem-riverside-river-suite"),
  roomTypeName: "River Suite",
  bedConfig: "1 king + 1 sofa bed",
  tripContext: {
    checkIn: "2026-08-10",
    checkOut: "2026-08-14",
    adults: 2,
    children: 0,
    rooms: 1,
  },
  leadGuest: {
    fullName: "Ana Ferreira",
    email: toEmailAddress("ana@example.com"),
    phone: "+351 912 345 678",
  },
  pricePerNight: { amountMinorUnits: 24000, currency: "EUR" },
};

const confirmed: Reservation = {
  id: toReservationId("res-lis-001"),
  reference: toReservationReference("BK-LIS-001"),
  status: "confirmed",
  snapshot,
  createdAt: "2026-07-01T09:30:00.000Z",
  cancellation: null,
};

const cancelled: Reservation = {
  ...confirmed,
  id: toReservationId("res-opo-003"),
  reference: toReservationReference("BK-OPO-003"),
  status: "cancelled",
  cancellation: {
    reason: "Guest changed travel dates",
    cancelledAt: "2026-07-02T08:40:00.000Z",
  },
};

describe("reservationToRowProps", () => {
  it("reads the row from the frozen snapshot, deriving the 4-night total", () => {
    // €240/night × 4 nights = €960.00 — derived (ADR 0008), never stored.
    expect(reservationToRowProps(confirmed)).toEqual({
      reference: "BK-LIS-001",
      guestName: "Ana Ferreira",
      hotelName: "Belém Riverside",
      locationLabel: "Lisbon · Portugal",
      stayDates: "Aug 10 – Aug 14",
      status: { label: "Confirmed", tone: "positive" },
      total: "€960.00",
      detailsHref: "/reservations/res-lis-001",
    });
  });
});

describe("reservationToDetailProps", () => {
  it("maps a confirmed reservation with no cancellation block", () => {
    const props = reservationToDetailProps(confirmed);
    expect(props.nights).toBe("4 nights");
    expect(props.pricePerNight).toBe("€240.00");
    expect(props.total).toBe("€960.00");
    expect(props.guestEmail).toBe("ana@example.com");
    expect(props.canCancel).toBe(true);
    expect(props.cancellation).toBeNull();
  });

  it("surfaces the cancellation block for a cancelled reservation", () => {
    const props = reservationToDetailProps(cancelled);
    expect(props.status).toEqual({ label: "Cancelled", tone: "muted" });
    expect(props.canCancel).toBe(false);
    expect(props.cancellation).toEqual({
      reason: "Guest changed travel dates",
      cancelledOn: "Jul 2",
    });
  });
});
