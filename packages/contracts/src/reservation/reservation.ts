import { z } from "zod";

import { bookingSnapshotDtoSchema } from "./booking-snapshot.js";

// Wire ids are plain non-empty strings, deliberately UNBRANDED. The
// reservations domain owns the ReservationId / ReservationReference brands and
// applies them when a DTO is mapped in (packages/reservations/infrastructure).
// Branding here too would mint a second, incompatible brand for the same
// concept and fight the mapper. (hotel/ids brands because hotel-catalog has no
// separate domain layer — it brands at its one typed layer; reservations brands
// at the domain instead.)
export const reservationIdSchema = z.string().min(1);
export const reservationReferenceSchema = z.string().min(1);

// The whole state machine on the wire: creation lands `confirmed`, the admin
// cancel is the single edge, `cancelled` is terminal. Parallels the domain's
// RESERVATION_STATUSES.
export const reservationStatusSchema = z.enum(["confirmed", "cancelled"]);
export type ReservationStatusDto = z.infer<typeof reservationStatusSchema>;

// What a cancelled reservation carries that a confirmed one does not — present
// iff status is `cancelled` (enforced on the reservation body below).
export const cancellationDtoSchema = z.object({
  reason: z.string().trim().min(1),
  cancelledAt: z.iso.datetime(),
});
export type CancellationDto = z.infer<typeof cancellationDtoSchema>;

// Single-reservation response — the create / get / cancel endpoints all return
// this body. `cancellation` is null while confirmed. The refine keeps status
// and cancellation coherent on the wire: a confirmed reservation never carries
// a cancellation, a cancelled one always does.
export const reservationDtoSchema = z
  .object({
    id: reservationIdSchema,
    reference: reservationReferenceSchema,
    status: reservationStatusSchema,
    snapshot: bookingSnapshotDtoSchema,
    createdAt: z.iso.datetime(),
    cancellation: cancellationDtoSchema.nullable(),
  })
  .refine((r) => (r.status === "cancelled") === (r.cancellation !== null), {
    message: "cancellation must be present iff status is cancelled",
    path: ["cancellation"],
  });
export type ReservationDto = z.infer<typeof reservationDtoSchema>;

// List response — the envelope leaves room for pagination, mirroring the hotel
// search envelope. An empty list is a first-class renderable state (the admin's
// "no reservations yet").
export const reservationListResponseSchema = z.object({
  reservations: z.array(reservationDtoSchema),
});
export type ReservationListResponse = z.infer<
  typeof reservationListResponseSchema
>;
