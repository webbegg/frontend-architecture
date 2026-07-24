export { apiErrorToDisplay, type ErrorDisplay } from "./error-display.js";
// Screens type their query / mutation errors against this without reaching api-client.
export type { ApiError } from "@repo/api-client";
export {
  buildBookingSnapshot,
  type BuildBookingSnapshotInput,
} from "./booking-snapshot-builder.js";
export {
  formatDay,
  formatMoney,
  formatNights,
  formatStayDates,
} from "./formatting.js";
export {
  createReservationMutations,
  type CancelReservationVariables,
  type ReservationMutations,
} from "./mutations.js";
export {
  reservationToDetailProps,
  reservationToRowProps,
  type CancellationDisplay,
  type ReservationDetailProps,
  type ReservationRowProps,
} from "./prop-mappers.js";
export {
  createReservationQueries,
  reservationKeys,
  type ReservationQueries,
} from "./queries.js";
export { reservationDetailPath, reservationRoutes } from "./routes.js";
export {
  reservationStatusDisplay,
  type StatusDisplay,
  type StatusTone,
} from "./status-display.js";
