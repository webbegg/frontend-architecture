import { z } from "zod";

import { amenitySchema } from "./amenity.js";
import { hotelIdSchema } from "./ids.js";

// List DTO — deliberately distinct from the detail DTO so mappers do real work.
export const hotelSummaryDtoSchema = z.object({
  id: hotelIdSchema,
  name: z.string().min(1),
  city: z.string().min(1),
  country: z.string().min(1),
  starRating: z.number().int().min(1).max(5),
  mainImage: z.string().min(1), // root-relative local asset path, not a URL
  amenities: z.array(amenitySchema),
});
export type HotelSummaryDto = z.infer<typeof hotelSummaryDtoSchema>;

export const hotelSearchResponseSchema = z.object({
  hotels: z.array(hotelSummaryDtoSchema), // envelope leaves room for pagination
});
export type HotelSearchResponse = z.infer<typeof hotelSearchResponseSchema>;
