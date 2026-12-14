import type { ComponentSize } from "./tokens.js";

// daisyUI class vocabulary (map #34, prototypes #37 and #38). Plain strings, no
// framework and no tailwind-variants: the theme.css plugin block gives the
// classes their look, and this map is the one place both apps get the exact
// same class string from. Tailwind scans this file (see theme.css @source).

export type ButtonTone = "primary" | "neutral";

const buttonTone: Record<ButtonTone, string> = {
  primary: "btn-primary",
  // daisyUI's btn-neutral is a solid dark button; today's neutral is a
  // bordered surface button, which is daisyUI's plain `btn` (base-200).
  neutral: "",
};

const buttonSize: Record<ComponentSize, string> = {
  sm: "btn-sm",
  md: "",
  lg: "btn-lg",
};

export function daisyButtonClass({
  tone = "primary",
  size = "md",
}: { tone?: ButtonTone; size?: ComponentSize } = {}): string {
  return ["btn", buttonTone[tone], buttonSize[size]].filter(Boolean).join(" ");
}
