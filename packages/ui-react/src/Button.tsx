import type { ReactNode } from "react";

import type { ComponentSize } from "@repo/ui-contracts";
import { buttonRecipe } from "@repo/ui-recipes";

export interface ButtonProps {
  children?: ReactNode;
  type?: "button" | "submit";
  tone?: "primary" | "neutral";
  size?: ComponentSize;
  disabled?: boolean;
  onClick?: () => void;
  "aria-label"?: string;
  className?: string;
}

export function Button({
  children,
  type = "button",
  tone,
  size,
  disabled,
  onClick,
  "aria-label": ariaLabel,
  className,
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      className={buttonRecipe({ tone, size, class: className })}
    >
      {children}
    </button>
  );
}
