export {
  amenityDisplay,
  type AmenityDisplay,
} from "./amenity-display.js";
export { apiErrorToDisplay, type ErrorDisplay } from "./error-display.js";
// Screens type their query errors against this without reaching api-client.
export type { ApiError } from "@repo/api-client";
export {
  hotelToCardProps,
  hotelToDetailsHeaderProps,
  roomTypeToCardProps,
  type DetailsHeaderProps,
  type HotelCardProps,
  type RoomCardProps,
} from "./prop-mappers.js";
export {
  createHotelQueries,
  hotelKeys,
  type HotelQueries,
} from "./queries.js";
export { hotelCatalogRoutes, hotelDetailsPath } from "./routes.js";
export {
  decodeSearchCriteria,
  encodeSearchCriteria,
} from "./search-criteria-codec.js";
export { formatTripContext } from "./trip-context.js";
