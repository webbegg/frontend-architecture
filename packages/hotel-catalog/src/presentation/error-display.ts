import type { ApiError } from "@repo/api-client";

export interface ErrorDisplay {
  flavor: "not-found" | "generic";
  title: string;
  message: string;
}

// ErrorState flavor branches on kind/status (§10): a 404 is a real state with
// its own copy and a link home; everything else is a generic failure + Retry.
export function apiErrorToDisplay(error: ApiError): ErrorDisplay {
  if (error.kind === "http" && error.status === 404) {
    return {
      flavor: "not-found",
      title: "Hotel not found",
      message:
        "We couldn't find that hotel. It may have been removed from the catalog.",
    };
  }
  return {
    flavor: "generic",
    title: "Something went wrong",
    message: "We couldn't load this right now. Please try again.",
  };
}
