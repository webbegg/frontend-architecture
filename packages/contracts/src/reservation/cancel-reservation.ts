import { z } from "zod";

// Cancel request — the admin's single write is a cancellation reason. The
// reservation id rides in the URL path; the cancelled reservation comes back as
// a ReservationDto (status `cancelled`, cancellation populated).
export const cancelReservationRequestSchema = z.object({
  reason: z.string().trim().min(1),
});
export type CancelReservationRequest = z.infer<
  typeof cancelReservationRequestSchema
>;
