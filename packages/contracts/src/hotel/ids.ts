import { z } from "zod";

// Opaque, globally unique ids; readable slugs in fixtures. No format constraint.
export const hotelIdSchema = z.string().min(1).brand<"HotelId">();
export const roomTypeIdSchema = z.string().min(1).brand<"RoomTypeId">();
