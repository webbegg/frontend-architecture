import type { IconName } from "@repo/ui-contracts";
import { amenityListRecipe } from "@repo/ui-recipes";

import { Icon } from "./Icon.js";

export interface AmenityListItem {
  icon: IconName;
  label: string;
}

export interface AmenityListProps {
  items: AmenityListItem[];
  variant?: "compact" | "full";
}

export function AmenityList({ items, variant }: AmenityListProps) {
  const { root, item, icon, label } = amenityListRecipe({ variant });

  return (
    <ul className={root()}>
      {items.map((amenity) => (
        <li key={amenity.label} className={item()}>
          <Icon name={amenity.icon} size="sm" className={icon()} />
          <span className={label()}>{amenity.label}</span>
        </li>
      ))}
    </ul>
  );
}
