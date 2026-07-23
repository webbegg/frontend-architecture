import type { SearchCriteria } from "../../domain/search-criteria.js";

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

// ISO date strings are split textually — never routed through Date, whose
// timezone rules could shift the day (ADR 0005).
function formatIsoDate(iso: string): string {
  const [, month, day] = iso.split("-");
  return `${MONTHS[Number(month) - 1]} ${Number(day)}`;
}

function count(n: number, singular: string, plural: string): string {
  return `${n} ${n === 1 ? singular : plural}`;
}

// The visible ADR-0001 echo: Trip Context is displayed, never used to filter.
export function formatTripContext(criteria: SearchCriteria): string {
  const parts = [
    `${formatIsoDate(criteria.checkIn)} – ${formatIsoDate(criteria.checkOut)}`,
    count(criteria.adults, "adult", "adults"),
  ];
  if (criteria.children > 0) {
    parts.push(count(criteria.children, "child", "children"));
  }
  parts.push(count(criteria.rooms, "room", "rooms"));
  return parts.join(" · ");
}
