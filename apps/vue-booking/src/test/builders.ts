import {
  toHotelId,
  toRoomTypeId,
  type Hotel,
  type RoomType,
  type SearchCriteria,
} from "@repo/hotel-catalog/domain";
import {
  toEmailAddress,
  toHotelId as toReservationHotelId,
  toReservationId,
  toReservationReference,
  toRoomTypeId as toReservationRoomTypeId,
  type BookingSnapshot,
  type Money,
  type Reservation,
} from "@repo/reservations/domain";

// Plain-data builders for screen tests: each returns a complete, valid value
// and lets a test override only the field it cares about.

export function makeCriteria(
  overrides: Partial<SearchCriteria> = {},
): SearchCriteria {
  return {
    destination: "Lisbon",
    checkIn: "2030-07-01",
    checkOut: "2030-07-04",
    adults: 2,
    children: 0,
    rooms: 1,
    ...overrides,
  };
}

export function makeHotel(overrides: Partial<Hotel> = {}): Hotel {
  return {
    id: toHotelId("lisboa-plaza"),
    name: "Lisboa Plaza",
    location: {
      city: "Lisbon",
      country: "Portugal",
      address: "Av. da Liberdade 1",
    },
    description: "A grand hotel on the main avenue.",
    starRating: 4,
    amenities: ["wifi", "pool"],
    images: ["/images/lisboa-plaza-1.jpg", "/images/lisboa-plaza-2.jpg"],
    ...overrides,
  };
}

export function makeRoomType(overrides: Partial<RoomType> = {}): RoomType {
  return {
    id: toRoomTypeId("lisboa-plaza-deluxe-double"),
    hotelId: toHotelId("lisboa-plaza"),
    name: "Deluxe Double",
    description: "Spacious double with a city view.",
    maxOccupancy: 2,
    bedConfig: "1 king",
    ...overrides,
  };
}

export function eur(amountMinorUnits: number): Money {
  return { amountMinorUnits, currency: "EUR" };
}

export function makeSnapshot(
  overrides: Partial<BookingSnapshot> = {},
): BookingSnapshot {
  return {
    hotelId: toReservationHotelId("lisboa-plaza"),
    hotelName: "Lisboa Plaza",
    hotelLocation: { city: "Lisbon", country: "Portugal" },
    roomTypeId: toReservationRoomTypeId("lisboa-plaza-deluxe-double"),
    roomTypeName: "Deluxe Double",
    bedConfig: "1 king",
    tripContext: {
      checkIn: "2030-07-01",
      checkOut: "2030-07-04",
      adults: 2,
      children: 0,
      rooms: 1,
    },
    leadGuest: {
      fullName: "Ana Ferreira",
      email: toEmailAddress("ana@example.com"),
      phone: "+351 912 345 678",
    },
    pricePerNight: eur(14000),
    ...overrides,
  };
}

export function makeReservation(
  overrides: Partial<Reservation> = {},
): Reservation {
  return {
    id: toReservationId("res-001"),
    reference: toReservationReference("BK-001"),
    status: "confirmed",
    snapshot: makeSnapshot(),
    createdAt: "2030-06-01T10:00:00.000Z",
    cancellation: null,
    ...overrides,
  };
}
