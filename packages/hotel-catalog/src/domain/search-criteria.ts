import type { TripContext } from "@repo/shared-kernel";

// The full six-field query a guest submits. Structurally identical to the
// contracts schema's output — deliberately parallel, since domain imports only
// @repo/shared-kernel. The date + occupancy fields are the shared Trip Context
// (promoted to shared-kernel); destination is catalog-specific.
export type SearchCriteria = TripContext & {
  destination: string;
};
