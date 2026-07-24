import type { ReservationUseCases } from "../application/index.js";
import type { ReservationId } from "../domain/reservation.js";
import { normalized } from "./normalize.js";

// Query key + options factories both frameworks' TanStack Query adapters
// consume, mirroring hotelKeys / createHotelQueries. The admin lists and drills
// into reservations; the customer confirmation reads one back by id. Keys nest
// ["reservations"] → ["reservations","list"] and ["reservations","detail",id]
// so a cancel can invalidate the list and a single detail precisely.
export const reservationKeys = {
  all: ["reservations"] as const,
  list: () => [...reservationKeys.all, "list"] as const,
  details: () => [...reservationKeys.all, "detail"] as const,
  detail: (id: ReservationId) => [...reservationKeys.details(), id] as const,
};

export function createReservationQueries(useCases: ReservationUseCases) {
  return {
    list() {
      return {
        queryKey: reservationKeys.list(),
        queryFn: () => normalized(() => useCases.listReservations()),
        staleTime: 15_000,
      };
    },

    detail(id: ReservationId) {
      return {
        queryKey: reservationKeys.detail(id),
        queryFn: () => normalized(() => useCases.getReservation(id)),
        staleTime: 30_000,
      };
    },
  };
}

export type ReservationQueries = ReturnType<typeof createReservationQueries>;
