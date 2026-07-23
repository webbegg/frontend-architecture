import type { IconName } from "@repo/ui-contracts";
import { hotelCardRecipe } from "@repo/ui-recipes";

import { AmenityList } from "./AmenityList.js";
import { Image } from "./Image.js";
import { StarRating } from "./StarRating.js";

export interface HotelCardAmenity {
  icon: IconName;
  label: string;
}

export interface HotelCardProps {
  name: string;
  locationLabel: string;
  starRating: 1 | 2 | 3 | 4 | 5;
  imageSrc: string;
  imageAlt: string;
  amenities: HotelCardAmenity[];
  href: string;
}

// The whole card is one anchor — a results row is a single navigation target.
export function HotelCard({
  name,
  locationLabel,
  starRating,
  imageSrc,
  imageAlt,
  amenities,
  href,
}: HotelCardProps) {
  const { root, image, body, name: nameSlot, location } = hotelCardRecipe();

  return (
    <a href={href} className={root()}>
      <Image src={imageSrc} alt={imageAlt} className={image()} />
      <div className={body()}>
        <div className={nameSlot()}>{name}</div>
        <div className={location()}>{locationLabel}</div>
        <StarRating rating={starRating} />
        <AmenityList items={amenities} variant="compact" />
      </div>
    </a>
  );
}
