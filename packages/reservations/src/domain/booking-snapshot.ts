import type { Brand, TripContext } from "@repo/shared-kernel";

import type { LeadGuest } from "./lead-guest.js";
import { multiplyMoney, type Money } from "./money.js";

// Own branded ids, not hotel-catalog's. Two reasons, one enforced: the domain
// boundary matrix forbids importing another context's domain (§4); and the
// snapshot is a FROZEN COPY, so coupling to live catalog types would contradict
// "admin reads the snapshot, never joins live catalog". Opaque, no format
// constraint — readable slugs in fixtures.
export type HotelId = Brand<string, "HotelId">;
export type RoomTypeId = Brand<string, "RoomTypeId">;

export function toHotelId(value: string): HotelId {
  return value as HotelId;
}

export function toRoomTypeId(value: string): RoomTypeId {
  return value as RoomTypeId;
}

// What the reservation freezes at creation. Denormalized DISPLAY copies of the
// hotel + room — never live references — so the confirmation and admin views
// render standalone even if the catalog later changes or drops the entity. The
// ids ride along only as provenance (deep-link back if it still exists), never
// as the render source. Deliberately NOT the whole Hotel / RoomType: only the
// fields these views show. `pricePerNight` is the frozen source of truth; the
// stay total is derived, never stored (single source of truth).
export interface BookingSnapshot {
  hotelId: HotelId;
  hotelName: string;
  hotelLocation: { city: string; country: string };
  roomTypeId: RoomTypeId;
  roomTypeName: string;
  bedConfig: string;
  tripContext: TripContext;
  leadGuest: LeadGuest;
  pricePerNight: Money;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// ISO date split textually into integer parts, then Date.UTC — the deliberate,
// timezone-free parse ADR 0005 defers date arithmetic to. Both dates land on
// UTC midnight, so only their difference matters and no timezone can shift the
// count.
function toEpochDay(isoDate: string): number {
  const parts = isoDate.split("-");
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  return Date.UTC(year, month - 1, day) / MS_PER_DAY;
}

// Calendar nights of the stay. Honest date arithmetic, not rate-plan logic. A
// same-day or reversed range clamps to 0 rather than going negative.
export function stayNights(tripContext: TripContext): number {
  const nights =
    toEpochDay(tripContext.checkOut) - toEpochDay(tripContext.checkIn);
  return Math.max(0, nights);
}

// pricePerNight × nights, derived from the frozen rate and dates.
export function stayTotal(snapshot: BookingSnapshot): Money {
  return multiplyMoney(snapshot.pricePerNight, stayNights(snapshot.tripContext));
}
