import { createHotelCatalogApi } from "@repo/api-client";
import {
  createGetHotelDetails,
  createSearchHotels,
} from "@repo/hotel-catalog/application";
import { createHttpHotelRepository } from "@repo/hotel-catalog/infrastructure";
import { createHotelQueries } from "@repo/hotel-catalog/presentation/shared";

// Composition root: wire the http adapter into the use-cases and expose the
// query descriptors. No business rules live here.
const api = createHotelCatalogApi({ baseUrl: "/api" });
const repository = createHttpHotelRepository(api);

export const queries = createHotelQueries({
  searchHotels: createSearchHotels(repository),
  getHotelDetails: createGetHotelDetails(repository),
});
