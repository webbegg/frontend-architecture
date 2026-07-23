import { QueryClient } from "@tanstack/react-query";

import type { ApiError } from "@repo/hotel-catalog/presentation/shared";

// Every query error IS an ApiError (normalized in the query factories), so
// retry policy can be typed: an http status (404, 500) won't change on
// retry — only network-ish failures deserve another attempt.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) =>
        (error as unknown as ApiError).kind !== "http" && failureCount < 2,
    },
  },
});
