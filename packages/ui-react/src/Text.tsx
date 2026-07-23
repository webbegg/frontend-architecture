import type { ReactNode } from "react";

import type { Tone } from "@repo/ui-contracts";
import { textRecipe } from "@repo/ui-recipes";

export interface TextProps {
  as?: "p" | "span" | "h1" | "h2" | "h3" | "label";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  tone?: Tone | "muted";
  weight?: "normal" | "medium" | "semibold";
  htmlFor?: string; // only meaningful with as="label"
  children?: ReactNode;
  className?: string;
}

export function Text({
  as: Tag = "p",
  size,
  tone,
  weight,
  htmlFor,
  children,
  className,
}: TextProps) {
  return (
    <Tag
      className={textRecipe({ size, tone, weight, class: className })}
      {...(Tag === "label" && htmlFor !== undefined ? { htmlFor } : {})}
    >
      {children}
    </Tag>
  );
}
