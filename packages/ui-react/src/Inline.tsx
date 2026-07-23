import type { ReactNode } from "react";

import type { Space } from "@repo/ui-contracts";
import { inlineRecipe } from "@repo/ui-recipes";

export interface InlineProps {
  gap?: Space;
  wrap?: boolean;
  children?: ReactNode;
  className?: string;
}

export function Inline({ gap, wrap, children, className }: InlineProps) {
  return (
    <div className={inlineRecipe({ gap, wrap, class: className })}>
      {children}
    </div>
  );
}
