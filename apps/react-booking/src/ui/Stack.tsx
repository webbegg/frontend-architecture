import type { ReactNode } from "react";

import type { Space } from "@repo/ui/tokens";
import { stackRecipe } from "@repo/ui/recipes";

export interface StackProps {
  gap?: Space;
  children?: ReactNode;
  className?: string;
}

export function Stack({ gap, children, className }: StackProps) {
  return (
    <div className={stackRecipe({ gap, class: className })}>{children}</div>
  );
}
