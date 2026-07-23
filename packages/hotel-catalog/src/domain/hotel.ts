import type { Brand } from "@repo/shared-kernel";

// Opaque, globally unique; fixtures use readable slugs.
export type HotelId = Brand<string, "HotelId">;

export function toHotelId(value: string): HotelId {
  return value as HotelId;
}

// Closed union, deliberately parallel to the contracts enum (domain never
// imports contracts); a mapping test pins them aligned.
export const AMENITIES = [
  "wifi",
  "pool",
  "spa",
  "parking",
  "gym",
  "restaurant",
] as const;
export type Amenity = (typeof AMENITIES)[number];

export interface HotelLocation {
  city: string;
  country: string;
  address: string; // no coordinates
}

export interface Hotel {
  id: HotelId;
  name: string;
  location: HotelLocation;
  description: string;
  starRating: 1 | 2 | 3 | 4 | 5; // official star class, not a review score
  amenities: Amenity[];
  images: string[]; // local asset paths
}
