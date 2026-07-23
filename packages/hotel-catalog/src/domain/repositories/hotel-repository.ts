import type { Hotel, HotelId } from "../hotel.js";
import type { RoomType } from "../room-type.js";
import type { SearchCriteria } from "../search-criteria.js";

export interface HotelDetails {
  hotel: Hotel;
  roomTypes: RoomType[];
}

export interface HotelRepository {
  searchHotels(criteria: SearchCriteria): Promise<Hotel[]>; // summaries: roomTypes not loaded
  getHotelDetails(id: HotelId): Promise<HotelDetails>;
}
