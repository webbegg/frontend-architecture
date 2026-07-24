import { starRatingRecipe } from "@repo/ui/recipes";

import { Icon } from "./Icon.js";

export interface StarRatingProps {
  rating: 1 | 2 | 3 | 4 | 5;
}

const STARS = [1, 2, 3, 4, 5] as const;

export function StarRating({ rating }: StarRatingProps) {
  const { root, star } = starRatingRecipe();

  return (
    <div className={root()} role="img" aria-label={`${rating} out of 5 stars`}>
      {STARS.map((position) => (
        <Icon
          key={position}
          name="star"
          size="sm"
          fill
          className={star({ filled: position <= rating })}
        />
      ))}
    </div>
  );
}
