import type {
  HotelDetails,
  HotelRepository,
} from "../domain/repositories/hotel-repository.js";

// A lookup miss. The HTTP layer maps it to 404 and everything else to 500.
export class HotelNotFoundError extends Error {
  readonly id: string;

  constructor(id: string) {
    super(`No hotel with id "${id}"`);
    this.name = "HotelNotFoundError";
    this.id = id;
  }
}

// The server-side, read-only adapter over an injected catalog (the composition
// root maps the fixtures in; infrastructure may not import them). Search
// returns FULL domain hotels: the projection to the summary wire shape is the
// HTTP layer's job, exactly where the wire drops those fields.
export function createInMemoryHotelRepository(
  catalog: readonly HotelDetails[],
): HotelRepository {
  return {
    async searchHotels(criteria) {
      // ADR 0001: filter on destination only, a case-insensitive substring on
      // city or country; the trip context is echoed, not enforced.
      const destination = criteria.destination.toLowerCase();
      return catalog
        .map((details) => details.hotel)
        .filter(
          (hotel) =>
            hotel.location.city.toLowerCase().includes(destination) ||
            hotel.location.country.toLowerCase().includes(destination),
        );
    },

    async getHotelDetails(id) {
      const details = catalog.find((d) => d.hotel.id === id);
      if (!details) throw new HotelNotFoundError(id);
      return details;
    },
  };
}
