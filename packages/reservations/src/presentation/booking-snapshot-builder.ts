import {
  toHotelId,
  toRoomTypeId,
  type BookingSnapshot,
} from "../domain/booking-snapshot.js";
import { toEmailAddress } from "../domain/lead-guest.js";
import type { Money } from "../domain/money.js";

// Structural Trip Context — presentation never imports @repo/shared-kernel (see
// formatting.ts), so the input mirrors TripContext's shape rather than naming
// its type. Assigning it to the snapshot's TripContext field stays sound by
// structural typing.
interface TripContextInput {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  rooms: number;
}

export interface BuildBookingSnapshotInput {
  hotelId: string;
  hotelName: string;
  hotelLocation: { city: string; country: string };
  roomTypeId: string;
  roomTypeName: string;
  bedConfig: string;
  tripContext: TripContextInput;
  leadGuest: { fullName: string; email: string; phone: string };
  pricePerNight: Money;
}

// The write-path mirror of the domain→view prop-mappers: plain catalog + form
// fields → the frozen domain BookingSnapshot the create mutation posts. Lives in
// presentation so the branding (hotel/room ids, guest email) and assembly are
// tested once and kept out of the apps' framework code — the create command's
// natural input seam. Only the Vue customer builds one today; the email and
// phone are already contract-validated (leadGuestDtoSchema) on the form before
// this runs, so branding here is a pure cast, exactly as the domain treats ids.
export function buildBookingSnapshot(
  input: BuildBookingSnapshotInput,
): BookingSnapshot {
  return {
    hotelId: toHotelId(input.hotelId),
    hotelName: input.hotelName,
    hotelLocation: input.hotelLocation,
    roomTypeId: toRoomTypeId(input.roomTypeId),
    roomTypeName: input.roomTypeName,
    bedConfig: input.bedConfig,
    tripContext: input.tripContext,
    leadGuest: {
      fullName: input.leadGuest.fullName,
      email: toEmailAddress(input.leadGuest.email),
      phone: input.leadGuest.phone,
    },
    pricePerNight: input.pricePerNight,
  };
}
