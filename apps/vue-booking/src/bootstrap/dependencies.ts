import { createHotelCatalogApi } from "@repo/api-client";
import {
  createGetHotelDetails,
  createSearchHotels,
} from "@repo/hotel-catalog/application";
import { createHttpHotelRepository } from "@repo/hotel-catalog/infrastructure";
import { createHotelQueries } from "@repo/hotel-catalog/presentation/shared";

// Composition root: wire api → repository → use-cases → queries. No business
// rules live here.
const api = createHotelCatalogApi({ baseUrl: "/api" });
const repository = createHttpHotelRepository(api);

export const queries = createHotelQueries({
  searchHotels: createSearchHotels(repository),
  getHotelDetails: createGetHotelDetails(repository),
});
