import type { Money } from "@repo/reservations/domain";

// The customer app's own price origin — #21's call on the fog #19 left open.
// The catalog carries no rate (a Room Type has no price) and the reservations
// backend has no rate table or quote endpoint: a backend rate would be the
// out-of-scope pricing context (ADR 0008, #19). So the Vue create-flow supplies
// the nightly rate it freezes into the Booking Snapshot, and this small authored
// per-room fixture is that source — the client-side stand-in for what a real
// pricing service would return. Amounts are integer minor units (EUR cents),
// and agree with the seed reservation fixtures where they overlap (river-suite,
// bridge-double, promenade-double).
function eur(amountMinorUnits: number): Money {
  return { amountMinorUnits, currency: "EUR" };
}

const ROOM_RATES: Record<string, Money> = {
  "lisboa-plaza-deluxe-double": eur(14000),
  "lisboa-plaza-courtyard-twin": eur(11000),
  "alfama-terrace-standard-double": eur(9500),
  "alfama-terrace-river-view": eur(13000),
  "alfama-terrace-family-room": eur(17000),
  "belem-riverside-classic-double": eur(12000),
  "belem-riverside-river-suite": eur(24000),
  "belem-riverside-family-suite": eur(21000),
  "belem-riverside-penthouse": eur(42000),
  "chiado-express-single": eur(7000),
  "porto-douro-view-classic": eur(9000),
  "porto-douro-view-bridge-double": eur(16000),
  "porto-douro-view-attic-suite": eur(19000),
  "ribeira-boutique-cosy-double": eur(10500),
  "ribeira-boutique-loft": eur(18000),
  "porto-station-inn-double": eur(8500),
  "porto-station-inn-triple": eur(12500),
  "barcelona-eixample-interior-double": eur(11000),
  "barcelona-eixample-gallery-double": eur(14500),
  "barcelona-eixample-terrace-suite": eur(26000),
  "gotic-quarter-rooms-double": eur(9800),
  "gotic-quarter-rooms-twin": eur(9200),
  "rambla-grand-classic": eur(20000),
  "rambla-grand-promenade-double": eur(31000),
  "rambla-grand-royal-suite": eur(52000),
};

// A stable, id-derived fallback so a room added to the catalog without a hand-set
// rate still shows a plausible, consistent price rather than nothing — a hash
// over the id, never random, so the same room always quotes the same number.
function fallbackRate(roomTypeId: string): Money {
  let hash = 0;
  for (let index = 0; index < roomTypeId.length; index += 1) {
    hash = (hash * 31 + roomTypeId.charCodeAt(index)) % 100_000;
  }
  return eur(8000 + (hash % 300) * 100); // €80–€378
}

export function rateForRoom(roomTypeId: string): Money {
  return ROOM_RATES[roomTypeId] ?? fallbackRate(roomTypeId);
}
