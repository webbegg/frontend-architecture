import type { ReservationUseCases } from "../application/index.js";
import type { BookingSnapshot } from "../domain/booking-snapshot.js";
import type { ReservationId } from "../domain/reservation.js";
import { normalized } from "./normalize.js";

// The write half of the shared presentation — mutation option factories both
// frameworks' useMutation adapters consume, symmetric to createReservationQueries.
// app-screens may not reach the application layer (boundary matrix), so the two
// commands cross into the framework only through here. Each returns a normalized
// mutationFn in the same options shape a query returns, so a screen spreads it
// straight into useMutation; invalidation is the screen's call via the exported
// reservationKeys.

export interface CancelReservationVariables {
  id: ReservationId;
  reason: string;
}

export function createReservationMutations(useCases: ReservationUseCases) {
  return {
    // Customer create-flow: post the frozen snapshot, land a confirmed
    // reservation back (server-minted id / reference / createdAt).
    create() {
      return {
        mutationFn: (snapshot: BookingSnapshot) =>
          normalized(() => useCases.createReservation(snapshot)),
      };
    },

    // Admin cancel: the single write, keyed by id + reason. The cancelled
    // reservation comes back with status `cancelled` and its cancellation set.
    cancel() {
      return {
        mutationFn: (variables: CancelReservationVariables) =>
          normalized(() =>
            useCases.cancelReservation(variables.id, variables.reason),
          ),
      };
    },
  };
}

export type ReservationMutations = ReturnType<
  typeof createReservationMutations
>;
