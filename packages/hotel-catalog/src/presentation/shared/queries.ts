import { toApiError } from "@repo/api-client";

import type { HotelCatalogUseCases } from "../../application/index.js";
import type { HotelId } from "../../domain/hotel.js";
import type { SearchCriteria } from "../../domain/search-criteria.js";

// Every rejection leaving a queryFn is an ApiError — ErrorState branches on
// kind/status without ever seeing a raw ky error.
async function normalized<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    throw toApiError(error);
  }
}

// Key shape pinned by the prompt: ["hotels"] → ["hotels","search",criteria]
// and ["hotels","detail",id]. Both frameworks' Query adapters consume these.
export const hotelKeys = {
  all: ["hotels"] as const,

  searches: () => [...hotelKeys.all, "search"] as const,

  search: (criteria: SearchCriteria) =>
    [...hotelKeys.searches(), criteria] as const,

  details: () => [...hotelKeys.all, "detail"] as const,

  detail: (hotelId: HotelId) => [...hotelKeys.details(), hotelId] as const,
};

export function createHotelQueries(useCases: HotelCatalogUseCases) {
  return {
    search(criteria: SearchCriteria) {
      return {
        queryKey: hotelKeys.search(criteria),
        queryFn: () => normalized(() => useCases.searchHotels(criteria)),
        staleTime: 30_000,
      };
    },

    detail(hotelId: HotelId) {
      return {
        queryKey: hotelKeys.detail(hotelId),
        queryFn: () => normalized(() => useCases.getHotelDetails(hotelId)),
        staleTime: 60_000,
      };
    },
  };
}

export type HotelQueries = ReturnType<typeof createHotelQueries>;
