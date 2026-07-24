import type { Money } from "../domain/money.js";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

// The calendar date part of an ISO date OR datetime, split textually — never
// routed through Date, whose timezone rules could shift the day (ADR 0005). A
// datetime's time-of-day is dropped: the admin sees the date as it was written.
function isoDatePart(iso: string): string {
  const t = iso.indexOf("T");
  return t === -1 ? iso : iso.slice(0, t);
}

// "Aug 10" — a single ISO day rendered for display.
export function formatDay(iso: string): string {
  const [, month, day] = isoDatePart(iso).split("-");
  return `${MONTHS[Number(month) - 1]} ${Number(day)}`;
}

// "Aug 10 – Aug 14". Structural param (not shared-kernel's TripContext) so
// presentation never imports outside its sanctioned surfaces.
export function formatStayDates(stay: {
  checkIn: string;
  checkOut: string;
}): string {
  return `${formatDay(stay.checkIn)} – ${formatDay(stay.checkOut)}`;
}

export function formatNights(nights: number): string {
  return `${nights} ${nights === 1 ? "night" : "nights"}`;
}

const CURRENCY_SYMBOLS: Record<Money["currency"], string> = { EUR: "€" };

// Integer minor units → a display string ("€240.00"). Money math already
// happened in the domain (stayTotal); this is pure presentation. EUR only today
// (closed union) — a new currency is a compile error on CURRENCY_SYMBOLS.
export function formatMoney(money: Money): string {
  const major = (money.amountMinorUnits / 100).toFixed(2);
  return `${CURRENCY_SYMBOLS[money.currency]}${major}`;
}
