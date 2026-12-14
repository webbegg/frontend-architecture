import {
  cancel,
  createReservation,
  toEmailAddress,
  toHotelId,
  toReservationId,
  toReservationReference,
  toRoomTypeId,
  type BookingSnapshot,
  type Reservation,
} from "@repo/reservations/domain";

// In-test builders over the real domain constructors, so a built reservation
// always honours the same invariants the app does (a cancelled one went through
// `cancel`, not a hand-edited status). Defaults mirror the seeded fixtures.

export function buildSnapshot(
  overrides: Partial<BookingSnapshot> = {},
): BookingSnapshot {
  return {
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
      email: toEmailAddress("ana.ferreira@example.com"),
      phone: "+351 912 345 678",
    },
    pricePerNight: { amountMinorUnits: 24000, currency: "EUR" },
    ...overrides,
  };
}

export interface BuildReservationInput {
  id?: string;
  reference?: string;
  snapshot?: Partial<BookingSnapshot>;
  createdAt?: string;
}

export function buildConfirmedReservation(
  input: BuildReservationInput = {},
): Reservation {
  return createReservation({
    id: toReservationId(input.id ?? "res-lis-001"),
    reference: toReservationReference(input.reference ?? "BK-LIS-001"),
    snapshot: buildSnapshot(input.snapshot),
    createdAt: input.createdAt ?? "2026-07-01T09:30:00.000Z",
  });
}

export function buildCancelledReservation(
  input: BuildReservationInput & { reason?: string; cancelledAt?: string } = {},
): Reservation {
  return cancel(
    buildConfirmedReservation({
      id: "res-opo-003",
      reference: "BK-OPO-003",
      ...input,
    }),
    {
      reason: input.reason ?? "Guest changed travel dates",
      cancelledAt: input.cancelledAt ?? "2026-07-02T08:40:00.000Z",
    },
  );
}

// The three seeded admin rows (two confirmed, one cancelled).
export function buildSeededReservations(): Reservation[] {
  return [
    buildConfirmedReservation(),
    buildConfirmedReservation({
      id: "res-bcn-002",
      reference: "BK-BCN-002",
      snapshot: {
        hotelName: "Rambla Grand",
        hotelLocation: { city: "Barcelona", country: "Spain" },
        roomTypeName: "Promenade Double",
        bedConfig: "1 king",
        tripContext: {
          checkIn: "2026-09-02",
          checkOut: "2026-09-05",
          adults: 2,
          children: 1,
          rooms: 1,
        },
        leadGuest: {
          fullName: "Marc Oliver",
          email: toEmailAddress("marc.oliver@example.com"),
          phone: "+34 600 111 222",
        },
        pricePerNight: { amountMinorUnits: 31000, currency: "EUR" },
      },
    }),
    buildCancelledReservation({
      snapshot: {
        hotelName: "Porto Douro View",
        hotelLocation: { city: "Porto", country: "Portugal" },
        roomTypeName: "Bridge View Double",
        bedConfig: "1 king",
        tripContext: {
          checkIn: "2026-08-20",
          checkOut: "2026-08-22",
          adults: 1,
          children: 0,
          rooms: 1,
        },
        leadGuest: {
          fullName: "Sofia Nunes",
          email: toEmailAddress("sofia.nunes@example.com"),
          phone: "+351 933 987 654",
        },
        pricePerNight: { amountMinorUnits: 16000, currency: "EUR" },
      },
    }),
  ];
}
