import type { Hotel, HotelId } from "../domain/hotel.js";
import type {
  HotelDetails,
  HotelRepository,
} from "../domain/repositories/hotel-repository.js";
import type { SearchCriteria } from "../domain/search-criteria.js";

// Thin, framework-free query use-cases delegating to the HotelRepository port.
// The catalog filters on destination only; Trip Context is echoed, not
// enforced (ADR 0001) — enforcement lives with the future availability context.

export type SearchHotels = (criteria: SearchCriteria) => Promise<Hotel[]>;

export function createSearchHotels(repository: HotelRepository): SearchHotels {
  return (criteria) => repository.searchHotels(criteria);
}

export type GetHotelDetails = (id: HotelId) => Promise<HotelDetails>;

export function createGetHotelDetails(
  repository: HotelRepository,
): GetHotelDetails {
  return (id) => repository.getHotelDetails(id);
}

export interface HotelCatalogUseCases {
  searchHotels: SearchHotels;
  getHotelDetails: GetHotelDetails;
}
