import type { ReactNode } from "react";

import { linkRecipe } from "@repo/ui/recipes";

import { withBase } from "./with-base.js";

export interface LinkProps {
  href: string;
  variant?: "inline" | "unstyled";
  children?: ReactNode;
  "aria-label"?: string;
  className?: string;
}

// Plain anchor: routing stays the app's concern, so this works under any router.
export function Link({
  href,
  variant,
  children,
  "aria-label": ariaLabel,
  className,
}: LinkProps) {
  return (
    <a
      href={withBase(href)}
      aria-label={ariaLabel}
      className={linkRecipe({ variant, class: className })}
    >
      {children}
    </a>
  );
}
