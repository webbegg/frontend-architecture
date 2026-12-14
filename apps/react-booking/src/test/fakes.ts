import { vi } from "vitest";

import type { Reservation, ReservationId } from "@repo/reservations/domain";
import {
  reservationKeys,
  type ApiError,
  type CancelReservationVariables,
  type ReservationMutations,
  type ReservationQueries,
} from "@repo/reservations/presentation";

// Fake query / mutation factories, in the exact shapes the presentation layer
// hands screens (see createReservationQueries / createReservationMutations).
// Failures are plain ApiError values, as the real factories normalize them, so
// screens see what they see in production.

export const notFoundError: ApiError = {
  kind: "http",
  status: 404,
  body: null,
};
export const serverError: ApiError = { kind: "http", status: 500, body: null };

export interface FakeReservationsOptions {
  list?: () => Promise<Reservation[]>;
  detail?: (id: ReservationId) => Promise<Reservation>;
  cancel?: (variables: CancelReservationVariables) => Promise<Reservation>;
}

export interface FakeReservations {
  queries: ReservationQueries;
  mutations: ReservationMutations;
  // Spies, so a test can assert what the screen asked the application layer.
  listFn: ReturnType<typeof vi.fn<() => Promise<Reservation[]>>>;
  detailFn: ReturnType<
    typeof vi.fn<(id: ReservationId) => Promise<Reservation>>
  >;
  cancelFn: ReturnType<
    typeof vi.fn<
      (variables: CancelReservationVariables) => Promise<Reservation>
    >
  >;
}

export function createFakeReservations(
  options: FakeReservationsOptions = {},
): FakeReservations {
  const listFn = vi.fn(options.list ?? (async () => []));
  const detailFn = vi.fn(
    options.detail ??
      (async (): Promise<Reservation> => {
        throw notFoundError;
      }),
  );
  const cancelFn = vi.fn(
    options.cancel ??
      (async (): Promise<Reservation> => {
        throw serverError;
      }),
  );

  const queries: ReservationQueries = {
    list: () => ({
      queryKey: reservationKeys.list(),
      queryFn: () => listFn(),
      staleTime: 0,
    }),
    detail: (id) => ({
      queryKey: reservationKeys.detail(id),
      queryFn: () => detailFn(id),
      staleTime: 0,
    }),
  };

  const mutations: ReservationMutations = {
    create: () => ({
      mutationFn: async () => {
        throw new Error("create is not used by the admin screens");
      },
    }),
    cancel: () => ({
      mutationFn: (variables: CancelReservationVariables) =>
        cancelFn(variables),
    }),
  };

  return { queries, mutations, listFn, detailFn, cancelFn };
}
