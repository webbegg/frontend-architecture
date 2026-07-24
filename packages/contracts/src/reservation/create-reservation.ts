import { z } from "zod";

import { bookingSnapshotDtoSchema } from "./booking-snapshot.js";

// Create request — the customer create-flow ships the FULL frozen snapshot. The
// server mints the id, reference, createdAt and status (confirmed) and never
// joins the catalog to assemble the snapshot (ADR 0007): the client froze it at
// booking time and sends it whole. `pricePerNight` rides inside that snapshot —
// the client supplies the frozen nightly rate (ADR 0008); there is deliberately
// no rate table or quote endpoint on the reservations backend (that would be
// the out-of-scope pricing context). Where the customer app sources the number
// is #21's call.
export const createReservationRequestSchema = z.object({
  snapshot: bookingSnapshotDtoSchema,
});
export type CreateReservationRequest = z.infer<
  typeof createReservationRequestSchema
>;
