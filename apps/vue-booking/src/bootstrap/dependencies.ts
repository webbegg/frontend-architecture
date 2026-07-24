import { createHotelCatalogApi, createReservationsApi } from "@repo/api-client";
import {
  createGetHotelDetails,
  createSearchHotels,
} from "@repo/hotel-catalog/application";
import { createHttpHotelRepository } from "@repo/hotel-catalog/infrastructure";
import { createHotelQueries } from "@repo/hotel-catalog/presentation";
import {
  createCancelReservation,
  createCreateReservation,
  createGetReservation,
  createListReservations,
} from "@repo/reservations/application";
import { createHttpReservationRepository } from "@repo/reservations/infrastructure";
import {
  createReservationMutations,
  createReservationQueries,
} from "@repo/reservations/presentation";

import type { ReservationsContext } from "../screens";
import { rateForRoom } from "./room-rates.js";

// Composition root: wire api → repository → use-cases → queries. No business
// rules live here.
const api = createHotelCatalogApi({ baseUrl: "/api" });
const repository = createHttpHotelRepository(api);

export const queries = createHotelQueries({
  searchHotels: createSearchHotels(repository),
  getHotelDetails: createGetHotelDetails(repository),
});

// Reservations: the same wire for the second context. The customer app drives
// create + the confirmation read; the whole use-case set is assembled since the
// shared query/mutation factories are built over it (the admin app cancels).
const reservationRepository = createHttpReservationRepository(
  createReservationsApi({ baseUrl: "/api" }),
);
const reservationUseCases = {
  createReservation: createCreateReservation(reservationRepository),
  listReservations: createListReservations(reservationRepository),
  getReservation: createGetReservation(reservationRepository),
  cancelReservation: createCancelReservation(reservationRepository),
};

export const reservations: ReservationsContext = {
  queries: createReservationQueries(reservationUseCases),
  mutations: createReservationMutations(reservationUseCases),
  rateForRoom,
};
