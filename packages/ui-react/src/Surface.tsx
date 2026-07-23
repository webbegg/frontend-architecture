import type { ReactNode } from "react";

import { surfaceRecipe } from "@repo/ui-recipes";

export interface SurfaceProps {
  padding?: "none" | "sm" | "md" | "lg";
  children?: ReactNode;
  className?: string;
}

export function Surface({ padding, children, className }: SurfaceProps) {
  return (
    <div className={surfaceRecipe({ padding, class: className })}>
      {children}
    </div>
  );
}
