import type { ReactNode } from "react";

import { viewRecipe } from "@repo/ui/recipes";

export interface ViewProps {
  children?: ReactNode;
  className?: string;
}

// Neutral block element; layout-only classes may be layered on via className.
export function View({ children, className }: ViewProps) {
  return <div className={viewRecipe({ class: className })}>{children}</div>;
}
