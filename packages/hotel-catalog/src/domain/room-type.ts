import type { Brand } from "@repo/shared-kernel";

import type { HotelId } from "./hotel.js";

export type RoomTypeId = Brand<string, "RoomTypeId">;

export function toRoomTypeId(value: string): RoomTypeId {
  return value as RoomTypeId;
}

export interface RoomType {
  id: RoomTypeId;
  hotelId: HotelId;
  name: string;
  description: string;
  maxOccupancy: number; // capacity fact ("sleeps 2"), never a filter (ADR 0001)
  bedConfig: string; // display-only free text ("1 king", "2 twins")
}
