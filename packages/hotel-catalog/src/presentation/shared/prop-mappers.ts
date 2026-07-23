import type { Hotel } from "../../domain/hotel.js";
import type { RoomType } from "../../domain/room-type.js";
import type { SearchCriteria } from "../../domain/search-criteria.js";
import { amenityDisplay, type AmenityDisplay } from "./amenity-display.js";
import { hotelDetailsPath } from "./routes.js";
import { encodeSearchCriteria } from "./search-criteria-codec.js";

// Domain→prop mapping, seam 2 (§10): view-model props for the domain-dumb
// ui-* components. Both frameworks' screens consume these unchanged.

const CARD_AMENITY_LIMIT = 4;

export interface HotelCardProps {
  name: string;
  locationLabel: string;
  starRating: 1 | 2 | 3 | 4 | 5;
  imageSrc: string;
  imageAlt: string;
  amenities: AmenityDisplay[];
  detailsHref: string;
}

export function hotelToCardProps(
  hotel: Hotel,
  criteria: SearchCriteria,
): HotelCardProps {
  const params = new URLSearchParams(encodeSearchCriteria(criteria));
  return {
    name: hotel.name,
    locationLabel: `${hotel.location.city} · ${hotel.location.country}`,
    starRating: hotel.starRating,
    imageSrc: hotel.images[0] ?? "",
    imageAlt: hotel.name,
    amenities: hotel.amenities
      .slice(0, CARD_AMENITY_LIMIT)
      .map((a) => amenityDisplay[a]),
    detailsHref: `${hotelDetailsPath(hotel.id)}?${params.toString()}`,
  };
}

export interface DetailsHeaderProps {
  name: string;
  starRating: 1 | 2 | 3 | 4 | 5;
  addressLine: string;
  amenities: AmenityDisplay[]; // full list — the card cap is a results concern
}

export function hotelToDetailsHeaderProps(hotel: Hotel): DetailsHeaderProps {
  const { address, city, country } = hotel.location;
  return {
    name: hotel.name,
    starRating: hotel.starRating,
    addressLine: `${address}, ${city}, ${country}`,
    amenities: hotel.amenities.map((a) => amenityDisplay[a]),
  };
}

export interface RoomCardProps {
  name: string;
  description: string;
  sleepsLabel: string; // capacity fact — never availability language (ADR 0001)
  bedConfig: string;
}

export function roomTypeToCardProps(roomType: RoomType): RoomCardProps {
  return {
    name: roomType.name,
    description: roomType.description,
    sleepsLabel: `Sleeps ${roomType.maxOccupancy}`,
    bedConfig: roomType.bedConfig,
  };
}
