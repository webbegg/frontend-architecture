import { createContext, useContext, type ReactNode } from "react";

import type {
  ReservationMutations,
  ReservationQueries,
} from "@repo/reservations/presentation";

interface ReservationsContextValue {
  queries: ReservationQueries;
  mutations: ReservationMutations;
}

const ReservationsContext = createContext<ReservationsContextValue | null>(
  null,
);

export interface ReservationsProviderProps {
  queries: ReservationQueries;
  mutations: ReservationMutations;
  children: ReactNode;
}

// The admin builds its reservation queries + mutations at the composition root
// and injects them here — screens never construct infrastructure (mirrors the
// retired HotelCatalogProvider). The detail screen reaches the cancel command
// through `mutations`, the only path app-screens has to the application layer.
export function ReservationsProvider({
  queries,
  mutations,
  children,
}: ReservationsProviderProps) {
  return (
    <ReservationsContext.Provider value={{ queries, mutations }}>
      {children}
    </ReservationsContext.Provider>
  );
}

export function useReservations(): ReservationsContextValue {
  const value = useContext(ReservationsContext);
  if (value === null) {
    throw new Error(
      "useReservations must be used within a ReservationsProvider",
    );
  }
  return value;
}
