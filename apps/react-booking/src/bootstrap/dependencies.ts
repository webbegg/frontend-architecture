import { createReservationsApi } from "@repo/api-client";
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

// Composition root: wire api → repository → use-cases → queries + mutations. No
// business rules live here. The admin reads reservations (list + detail) and
// cancels them; the full use-case set feeds the shared query and mutation
// factories, the two surfaces app-screens is allowed to reach.
const repository = createHttpReservationRepository(
  createReservationsApi({ baseUrl: "/api" }),
);

const useCases = {
  createReservation: createCreateReservation(repository),
  listReservations: createListReservations(repository),
  getReservation: createGetReservation(repository),
  cancelReservation: createCancelReservation(repository),
};

export const queries = createReservationQueries(useCases);
export const mutations = createReservationMutations(useCases);
