import type { ReactNode } from "react";

import { daisyButtonClass, type ButtonTone } from "@repo/ui/daisy";
import type { ComponentSize } from "@repo/ui/tokens";

// Prototype (#37): the same props as Button, styled only by daisyUI classes
// from @repo/ui/daisy. Not used by any screen; see the side-by-side page at
// /prototype/buttons.html in dev.
export interface DaisyButtonProps {
  children?: ReactNode;
  type?: "button" | "submit";
  tone?: ButtonTone;
  size?: ComponentSize;
  disabled?: boolean;
  onClick?: () => void;
  "aria-label"?: string;
  className?: string;
}

export function DaisyButton({
  children,
  type = "button",
  tone,
  size,
  disabled,
  onClick,
  "aria-label": ariaLabel,
  className,
}: DaisyButtonProps) {
  const classes = daisyButtonClass({ tone, size });
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      className={className ? `${classes} ${className}` : classes}
    >
      {children}
    </button>
  );
}
