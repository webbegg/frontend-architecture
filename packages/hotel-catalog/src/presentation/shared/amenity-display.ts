import type { IconName } from "@repo/ui-contracts";

import type { Amenity } from "../../domain/hotel.js";

export interface AmenityDisplay {
  icon: IconName;
  label: string;
}

// Amenity → presentation vocabulary; ui-* components stay domain-dumb and
// receive these as plain props.
export const amenityDisplay: Record<Amenity, AmenityDisplay> = {
  wifi: { icon: "wifi", label: "Wi-Fi" },
  pool: { icon: "pool", label: "Pool" },
  spa: { icon: "spa", label: "Spa" },
  parking: { icon: "parking", label: "Parking" },
  gym: { icon: "gym", label: "Gym" },
  restaurant: { icon: "restaurant", label: "Restaurant" },
};
