import {
  reservationDtoSchema,
  type ReservationDto,
} from "@repo/contracts/reservation/reservation";

// Seed reservations for the backoffice admin: frozen booking snapshots, not
// live catalog joins (ADR 0007). Provenance ids/names echo the hotel fixtures
// so a deep-link back resolves, but every display field is a frozen copy —
// nothing here is fetched from hotel-catalog. Each carries a frozen nightly
// rate (ADR 0008); the stay total is derived by the domain, never stored.
//
// Two confirmed + one cancelled so the admin list, detail, and cancelled state
// all have something to render before any reservation is created live. Parsed
// once at module load: importing the fixtures proves they honor the contract.
const reservationFixtures = [
  {
    id: "res-lis-001",
    reference: "BK-LIS-001",
    status: "confirmed",
    snapshot: {
      hotelId: "belem-riverside",
      hotelName: "Belém Riverside",
      hotelLocation: { city: "Lisbon", country: "Portugal" },
      roomTypeId: "belem-riverside-river-suite",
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
        email: "ana.ferreira@example.com",
        phone: "+351 912 345 678",
      },
      pricePerNight: { amountMinorUnits: 24000, currency: "EUR" },
    },
    createdAt: "2026-07-01T09:30:00.000Z",
    cancellation: null,
  },
  {
    id: "res-bcn-002",
    reference: "BK-BCN-002",
    status: "confirmed",
    snapshot: {
      hotelId: "rambla-grand",
      hotelName: "Rambla Grand",
      hotelLocation: { city: "Barcelona", country: "Spain" },
      roomTypeId: "rambla-grand-promenade-double",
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
        email: "marc.oliver@example.com",
        phone: "+34 600 111 222",
      },
      pricePerNight: { amountMinorUnits: 31000, currency: "EUR" },
    },
    createdAt: "2026-07-03T16:12:00.000Z",
    cancellation: null,
  },
  {
    id: "res-opo-003",
    reference: "BK-OPO-003",
    status: "cancelled",
    snapshot: {
      hotelId: "porto-douro-view",
      hotelName: "Porto Douro View",
      hotelLocation: { city: "Porto", country: "Portugal" },
      roomTypeId: "porto-douro-view-bridge-double",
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
        email: "sofia.nunes@example.com",
        phone: "+351 933 987 654",
      },
      pricePerNight: { amountMinorUnits: 16000, currency: "EUR" },
    },
    createdAt: "2026-06-28T11:05:00.000Z",
    cancellation: {
      reason: "Guest changed travel dates",
      cancelledAt: "2026-07-02T08:40:00.000Z",
    },
  },
] satisfies ReservationDto[];

export const seedReservations: ReservationDto[] = reservationFixtures.map((r) =>
  reservationDtoSchema.parse(r),
);
