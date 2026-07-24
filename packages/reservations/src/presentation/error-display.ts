import type { ApiError } from "@repo/api-client";

export interface ErrorDisplay {
  flavor: "not-found" | "generic";
  title: string;
  message: string;
}

// Reservation-flavored ErrorState copy, mirroring hotel-catalog: a 404 (unknown
// reservation id) is a real state with its own copy; everything else is a
// generic failure + Retry.
export function apiErrorToDisplay(error: ApiError): ErrorDisplay {
  if (error.kind === "http" && error.status === 404) {
    return {
      flavor: "not-found",
      title: "Reservation not found",
      message: "We couldn't find that reservation. It may have been removed.",
    };
  }
  return {
    flavor: "generic",
    title: "Something went wrong",
    message: "We couldn't load this right now. Please try again.",
  };
}
