import { createContext, useContext, type ReactNode } from "react";

import type { HotelQueries } from "@repo/hotel-catalog/presentation";

interface HotelCatalogContextValue {
  queries: HotelQueries;
}

const HotelCatalogContext = createContext<HotelCatalogContextValue | null>(
  null,
);

export interface HotelCatalogProviderProps {
  queries: HotelQueries;
  children: ReactNode;
}

// Apps build the queries at their composition root and inject them here —
// screens never construct infrastructure.
export function HotelCatalogProvider({
  queries,
  children,
}: HotelCatalogProviderProps) {
  return (
    <HotelCatalogContext.Provider value={{ queries }}>
      {children}
    </HotelCatalogContext.Provider>
  );
}

export function useHotelCatalog(): HotelCatalogContextValue {
  const value = useContext(HotelCatalogContext);
  if (value === null) {
    throw new Error(
      "useHotelCatalog must be used within a HotelCatalogProvider",
    );
  }
  return value;
}
