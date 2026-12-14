import {
  render,
  type RenderOptions,
  type RenderResult,
} from "@testing-library/vue";
import { QueryClient, VueQueryPlugin } from "@tanstack/vue-query";
import { vi } from "vitest";

import type { ApiError } from "@repo/api-client";
import {
  createGetHotelDetails,
  createSearchHotels,
} from "@repo/hotel-catalog/application";
import type { HotelDetails } from "@repo/hotel-catalog/domain";
import { createInMemoryHotelRepository } from "@repo/hotel-catalog/infrastructure";
import {
  createHotelQueries,
  type HotelQueries,
} from "@repo/hotel-catalog/presentation";
import {
  createCancelReservation,
  createCreateReservation,
  createGetReservation,
  createListReservations,
} from "@repo/reservations/application";
import type { Money, Reservation } from "@repo/reservations/domain";
import { createInMemoryReservationRepository } from "@repo/reservations/infrastructure";
import {
  createReservationMutations,
  createReservationQueries,
  type ReservationMutations,
  type ReservationQueries,
} from "@repo/reservations/presentation";

import {
  hotelCatalogKey,
  reservationsKey,
  type HotelCatalogContext,
  type ReservationsContext,
} from "../screens";
import { eur } from "./builders";

// A fresh client per test; retries off so a failing query surfaces its error
// state immediately instead of backing off.
export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false },
    },
  });
}

// The real catalog application layer over the in-memory repository, seeded
// with exactly the hotels a test needs.
export function createCatalogContext(
  catalog: readonly HotelDetails[],
): HotelCatalogContext {
  const repository = createInMemoryHotelRepository(catalog);
  return {
    queries: createHotelQueries({
      searchHotels: createSearchHotels(repository),
      getHotelDetails: createGetHotelDetails(repository),
    }),
  };
}

// Queries whose every read rejects with the given ApiError (what the real
// queryFns surface after normalization), for error-state tests.
export function failingCatalogContext(error: ApiError): HotelCatalogContext {
  const reject = (): Promise<never> => Promise.reject(error);
  const base = createHotelQueries({
    searchHotels: reject,
    getHotelDetails: reject,
  });
  const queries: HotelQueries = {
    search: (criteria) => ({ ...base.search(criteria), queryFn: reject }),
    detail: (id) => ({ ...base.detail(id), queryFn: reject }),
  };
  return { queries };
}

export interface ReservationsFake {
  context: ReservationsContext;
  // Spy over the create mutation's mutationFn (still runs the real use-case).
  create: ReturnType<typeof vi.fn>;
}

// The real reservations application layer over the in-memory repository. The
// create mutation is wrapped in a spy so tests can assert the frozen snapshot.
export function createReservationsFake(
  seed: readonly Reservation[] = [],
  rate: Money = eur(14000),
): ReservationsFake {
  const repository = createInMemoryReservationRepository(seed, {
    now: () => "2030-06-01T10:00:00.000Z",
  });
  const useCases = {
    createReservation: createCreateReservation(repository),
    listReservations: createListReservations(repository),
    getReservation: createGetReservation(repository),
    cancelReservation: createCancelReservation(repository),
  };
  const mutations = createReservationMutations(useCases);
  const create = vi.fn(mutations.create().mutationFn);
  const spiedMutations: ReservationMutations = {
    ...mutations,
    create: () => ({ mutationFn: create }),
  };
  return {
    create,
    context: {
      queries: createReservationQueries(useCases),
      mutations: spiedMutations,
      rateForRoom: () => rate,
    },
  };
}

// A reservations context whose detail read rejects with the given ApiError.
export function failingReservationsContext(
  error: ApiError,
): ReservationsContext {
  const { context } = createReservationsFake();
  const queries: ReservationQueries = {
    ...context.queries,
    detail: (id) => ({
      ...context.queries.detail(id),
      queryFn: () => Promise.reject(error),
    }),
  };
  return { ...context, queries };
}

export interface ProviderOptions {
  catalog?: HotelCatalogContext;
  reservations?: ReservationsContext;
  queryClient?: QueryClient;
}

// Renders a screen with the app's seams wired the way bootstrap does it:
// provide/inject contexts plus a Vue Query client.
export function renderWithProviders<C>(
  component: C,
  {
    catalog,
    reservations,
    queryClient = createTestQueryClient(),
    global,
    ...options
  }: RenderOptions<C> & ProviderOptions = {},
): RenderResult & { queryClient: QueryClient } {
  const provide: Record<symbol, unknown> = { ...global?.provide };
  if (catalog) provide[hotelCatalogKey as symbol] = catalog;
  if (reservations) provide[reservationsKey as symbol] = reservations;

  const result = render(component, {
    ...options,
    global: {
      ...global,
      plugins: [[VueQueryPlugin, { queryClient }], ...(global?.plugins ?? [])],
      provide,
    },
  } as RenderOptions<C>);
  return { ...result, queryClient };
}
