import { z } from "zod";

import { amenitySchema } from "./amenity.js";
import { hotelIdSchema, roomTypeIdSchema } from "./ids.js";

export const hotelLocationDtoSchema = z.object({
  city: z.string().min(1),
  country: z.string().min(1),
  address: z.string().min(1),
});
export type HotelLocationDto = z.infer<typeof hotelLocationDtoSchema>;

export const roomTypeDtoSchema = z.object({
  id: roomTypeIdSchema,
  hotelId: hotelIdSchema,
  name: z.string().min(1),
  description: z.string(),
  maxOccupancy: z.number().int().min(1),
  bedConfig: z.string().min(1),
});
export type RoomTypeDto = z.infer<typeof roomTypeDtoSchema>;

// Detail DTO — room types embedded; no third endpoint.
export const hotelDetailDtoSchema = z.object({
  id: hotelIdSchema,
  name: z.string().min(1),
  location: hotelLocationDtoSchema,
  description: z.string(),
  starRating: z.number().int().min(1).max(5),
  amenities: z.array(amenitySchema),
  images: z.array(z.string().min(1)).min(1), // sparse fixture has exactly 1
  roomTypes: z.array(roomTypeDtoSchema).min(1),
});
export type HotelDetailDto = z.infer<typeof hotelDetailDtoSchema>;
