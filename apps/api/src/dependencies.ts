import { hotelDetails } from "@repo/fixtures/hotels";
import { seedReservations } from "@repo/fixtures/reservations";
import {
  createGetHotelDetails,
  createSearchHotels,
} from "@repo/hotel-catalog/application";
import {
  createInMemoryHotelRepository,
  detailDtoToHotelDetails,
} from "@repo/hotel-catalog/infrastructure";
import {
  createCancelReservation,
  createCreateReservation,
  createGetReservation,
  createListReservations,
} from "@repo/reservations/application";
import {
  createInMemoryReservationRepository,
  toDomainReservation,
} from "@repo/reservations/infrastructure";

import type { AppDeps } from "./app.js";

export interface DependencyOptions {
  // Injected so tests can assert deterministic timestamps.
  now?: () => string;
}

// The server's composition root, its counterpart to each app's bootstrap. The
// seed comes from @repo/fixtures, the same module the MSW mock serves (ADR
// 0011), mapped DTO→domain through each context's anti-corruption layer and
// handed to the in-memory adapters. Swapping them for a database is a change
// here and nowhere else.
export function createDependencies(options: DependencyOptions = {}): AppDeps {
  const hotelRepository = createInMemoryHotelRepository(
    hotelDetails.map(detailDtoToHotelDetails),
  );
  const reservationRepository = createInMemoryReservationRepository(
    seedReservations.map(toDomainReservation),
    options,
  );

  return {
    hotels: {
      searchHotels: createSearchHotels(hotelRepository),
      getHotelDetails: createGetHotelDetails(hotelRepository),
    },
    reservations: {
      createReservation: createCreateReservation(reservationRepository),
      listReservations: createListReservations(reservationRepository),
      getReservation: createGetReservation(reservationRepository),
      cancelReservation: createCancelReservation(reservationRepository),
    },
  };
}
