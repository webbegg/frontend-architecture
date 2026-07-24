// The workspace-wide shared kernel: primitives and value objects genuinely
// shared across bounded contexts. Deliberately tiny — a type earns its place
// here only once a second context needs it.

declare const brand: unique symbol;

export type Brand<T, B extends string> = T & { readonly [brand]: B };

// Trip Context: the date + occupancy fields a guest carries through the slice
// (CONTEXT.md). Promoted here once `reservations` needed to freeze it into a
// booking snapshot — now genuinely shared by hotel-catalog (its Search
// Criteria) and reservations. Dates are ISO-8601 strings, never Date (ADR
// 0005).
export interface TripContext {
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  adults: number;
  children: number;
  rooms: number;
}
