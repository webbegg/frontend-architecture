import type { ReactNode } from "react";

import { containerRecipe } from "@repo/ui-recipes";

export interface ContainerProps {
  size?: "narrow" | "content" | "wide";
  children?: ReactNode;
  className?: string;
}

export function Container({ size, children, className }: ContainerProps) {
  return (
    <div className={containerRecipe({ size, class: className })}>
      {children}
    </div>
  );
}
