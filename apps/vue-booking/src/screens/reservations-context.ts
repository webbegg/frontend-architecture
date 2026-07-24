import { inject, provide, type InjectionKey } from "vue";

import type { Money } from "@repo/reservations/domain";
import type {
  ReservationMutations,
  ReservationQueries,
} from "@repo/reservations/presentation";

// Seam 3 (§10), the reservations twin of hotelCatalogKey: screens receive their
// query + mutation layer — and the client-side quote source — via provide/inject,
// wired at the composition root. `rateForRoom` is the customer app's price origin
// (bootstrap/room-rates): the nightly rate a room quotes before it is frozen into
// the Booking Snapshot.
export interface ReservationsContext {
  queries: ReservationQueries;
  mutations: ReservationMutations;
  rateForRoom: (roomTypeId: string) => Money;
}

export const reservationsKey: InjectionKey<ReservationsContext> =
  Symbol("reservations");

export function provideReservations(context: ReservationsContext): void {
  provide(reservationsKey, context);
}

export function useReservations(): ReservationsContext {
  const context = inject(reservationsKey);
  if (context === undefined) {
    throw new Error(
      "useReservations requires a reservationsKey provider (app.provide or provideReservations)",
    );
  }
  return context;
}
