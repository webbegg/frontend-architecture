import { searchCriteriaSchema } from "@repo/contracts/hotel/search-criteria";

import type { SearchCriteria } from "../../domain/search-criteria.js";

// Round-trips SearchCriteria ↔ query-string params via the ONE shared schema.
// Dates stay ISO strings end to end (ADR 0005), so nothing here touches Date.

export function encodeSearchCriteria(
  criteria: SearchCriteria,
): Record<string, string> {
  return {
    destination: criteria.destination,
    checkIn: criteria.checkIn,
    checkOut: criteria.checkOut,
    adults: String(criteria.adults),
    children: String(criteria.children),
    rooms: String(criteria.rooms),
  };
}

// Null on missing/invalid params: both routers translate that into the
// redirect-to-`/` required by S2.
export function decodeSearchCriteria(params: unknown): SearchCriteria | null {
  const result = searchCriteriaSchema.safeParse(params);
  return result.success ? result.data : null;
}
