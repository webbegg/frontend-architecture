import {
  ChevronLeft,
  Dumbbell,
  Flower2,
  Minus,
  Plus,
  SquareParking,
  Star,
  UtensilsCrossed,
  Waves,
  Wifi,
  type LucideIcon,
} from "lucide-react";

import type { ComponentSize, IconName } from "@repo/ui-contracts";
import { iconRecipe } from "@repo/ui-recipes";

// Lucide is consumed ONLY here (§11): the rest of the slice speaks the closed
// IconName union from @repo/ui-contracts.
const icons: Record<IconName, LucideIcon> = {
  wifi: Wifi,
  pool: Waves,
  spa: Flower2,
  parking: SquareParking,
  gym: Dumbbell,
  restaurant: UtensilsCrossed,
  star: Star,
  "chevron-left": ChevronLeft,
  minus: Minus,
  plus: Plus,
};

export interface IconProps {
  name: IconName;
  size?: ComponentSize;
  fill?: boolean; // solid glyph (currentColor) — StarRating's filled stars
  className?: string;
}

export function Icon({ name, size, fill = false, className }: IconProps) {
  const Glyph = icons[name];
  return (
    <Glyph
      className={iconRecipe({ size, class: className })}
      aria-hidden="true"
      {...(fill ? { fill: "currentColor" } : {})}
    />
  );
}
