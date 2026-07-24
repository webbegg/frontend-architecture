import { z } from "zod";

import { leadGuestDtoSchema } from "./lead-guest.js";
import { moneyDtoSchema } from "./money.js";

// Trip Context on the wire — the date + occupancy fields the guest carries.
// Parallels @repo/shared-kernel's TripContext; contracts import nothing but zod
// (boundary matrix), so the shape is restated here. ISO dates as strings (ADR
// 0005); check-out after check-in is enforced, exactly as Search Criteria does.
export const tripContextDtoSchema = z
  .object({
    checkIn: z.iso.date(),
    checkOut: z.iso.date(),
    adults: z.number().int().min(1),
    children: z.number().int().min(0),
    rooms: z.number().int().min(1),
  })
  .refine((c) => c.checkOut > c.checkIn, {
    message: "Check-out must be after check-in",
    path: ["checkOut"],
  });
export type TripContextDto = z.infer<typeof tripContextDtoSchema>;

// The frozen Booking Snapshot as it rides the wire: denormalized DISPLAY copies
// of the hotel + room (never live references — ADR 0007), the trip context, the
// lead guest, and the frozen nightly rate (ADR 0008). `hotelId`/`roomTypeId`
// are provenance strings only — a deep-link back to the catalog if it still
// has them, never the render source — so they carry no brand here; the domain
// brands them when a DTO is mapped in. Deliberately NOT the whole Hotel /
// RoomType: only the fields the confirmation and admin views render.
export const bookingSnapshotDtoSchema = z.object({
  hotelId: z.string().min(1),
  hotelName: z.string().min(1),
  hotelLocation: z.object({
    city: z.string().min(1),
    country: z.string().min(1),
  }),
  roomTypeId: z.string().min(1),
  roomTypeName: z.string().min(1),
  bedConfig: z.string().min(1),
  tripContext: tripContextDtoSchema,
  leadGuest: leadGuestDtoSchema,
  pricePerNight: moneyDtoSchema,
});
export type BookingSnapshotDto = z.infer<typeof bookingSnapshotDtoSchema>;
