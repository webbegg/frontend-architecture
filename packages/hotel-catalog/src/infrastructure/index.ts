import type { HotelCatalogApi } from "@repo/api-client";

import type { HotelRepository } from "../domain/repositories/hotel-repository.js";
import { detailDtoToHotelDetails, summaryDtoToHotel } from "./mappers.js";

// The server's composition root maps the seed through this seam;
// summaryDtoToHotel stays internal.
export { detailDtoToHotelDetails };
export {
  createInMemoryHotelRepository,
  HotelNotFoundError,
} from "./in-memory-hotel-repository.js";

// Adapter over api-client; apps wire it at their composition roots.
export function createHttpHotelRepository(
  api: HotelCatalogApi,
): HotelRepository {
  return {
    async searchHotels(criteria) {
      const response = await api.searchHotels(criteria);
      return response.hotels.map(summaryDtoToHotel);
    },
    async getHotelDetails(id) {
      const dto = await api.getHotelById(id);
      return detailDtoToHotelDetails(dto);
    },
  };
}
