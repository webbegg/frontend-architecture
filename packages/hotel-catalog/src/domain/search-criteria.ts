// Structurally identical to the contracts schema's output — deliberately
// parallel, since domain imports only @repo/shared-kernel.
export interface SearchCriteria {
  destination: string;
  checkIn: string; // ISO-8601 date string (YYYY-MM-DD)
  checkOut: string;
  adults: number;
  children: number;
  rooms: number;
}
