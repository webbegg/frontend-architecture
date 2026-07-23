import type {
  HotelDetailDto,
  RoomTypeDto,
} from "@repo/contracts/hotel/hotel-detail";
import type { HotelSummaryDto } from "@repo/contracts/hotel/hotel-summary";

import { toHotelId, type Hotel } from "../domain/hotel.js";
import { toRoomTypeId, type RoomType } from "../domain/room-type.js";
import type { HotelDetails } from "../domain/repositories/hotel-repository.js";

function toStarRating(value: number): Hotel["starRating"] {
  // The DTO schema already guarantees an int in 1..5; this narrows the type.
  return value as Hotel["starRating"];
}

// Wire→domain, seam 1 (§10). The summary carries no address, description, or
// gallery — the domain shape fills them with empty values the results screen
// never renders; only getHotelDetails loads the full picture.
export function summaryDtoToHotel(dto: HotelSummaryDto): Hotel {
  return {
    id: toHotelId(dto.id),
    name: dto.name,
    location: { city: dto.city, country: dto.country, address: "" },
    description: "",
    starRating: toStarRating(dto.starRating),
    amenities: [...dto.amenities],
    images: [dto.mainImage],
  };
}

function roomTypeDtoToRoomType(dto: RoomTypeDto): RoomType {
  return {
    id: toRoomTypeId(dto.id),
    hotelId: toHotelId(dto.hotelId),
    name: dto.name,
    description: dto.description,
    maxOccupancy: dto.maxOccupancy,
    bedConfig: dto.bedConfig,
  };
}

export function detailDtoToHotelDetails(dto: HotelDetailDto): HotelDetails {
  return {
    hotel: {
      id: toHotelId(dto.id),
      name: dto.name,
      location: { ...dto.location },
      description: dto.description,
      starRating: toStarRating(dto.starRating),
      amenities: [...dto.amenities],
      images: [...dto.images],
    },
    roomTypes: dto.roomTypes.map(roomTypeDtoToRoomType),
  };
}
