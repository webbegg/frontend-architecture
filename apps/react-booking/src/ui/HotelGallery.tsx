import { useState } from "react";

import { hotelGalleryRecipe } from "@repo/ui/recipes";

import { Image } from "./Image.js";

export interface HotelGalleryProps {
  images: string[];
  alt: string;
}

export function HotelGallery({ images, alt }: HotelGalleryProps) {
  const [heroIndex, setHeroIndex] = useState(0);
  const { root, hero, thumbs, thumb } = hotelGalleryRecipe();

  const heroSrc = images[heroIndex] ?? images[0] ?? "";

  return (
    <div className={root()}>
      <Image src={heroSrc} alt={alt} className={hero()} />
      {images.length > 1 ? (
        <div className={thumbs()}>
          {images.map((src, index) => (
            <button
              key={src}
              type="button"
              className={thumb({
                selected: index === heroIndex,
                class: "overflow-hidden p-0",
              })}
              aria-label={`Show image ${index + 1} of ${images.length}`}
              aria-pressed={index === heroIndex}
              onClick={() => setHeroIndex(index)}
            >
              <img src={src} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
