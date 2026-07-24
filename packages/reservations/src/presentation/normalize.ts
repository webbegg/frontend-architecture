import { toApiError } from "@repo/api-client";

// Every rejection leaving a queryFn / mutationFn is an ApiError — screens branch
// on kind/status via apiErrorToDisplay without ever seeing a raw ky error.
// Shared by the query and mutation factories (hotel-catalog kept this private
// to queries; reservations has two write paths too, so it earns its own file).
export async function normalized<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    throw toApiError(error);
  }
}
