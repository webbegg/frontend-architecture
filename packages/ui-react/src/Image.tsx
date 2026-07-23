import { imageRecipe } from "@repo/ui-recipes";

export interface ImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function Image({ src, alt, className }: ImageProps) {
  return (
    <img src={src} alt={alt} className={imageRecipe({ class: className })} />
  );
}
