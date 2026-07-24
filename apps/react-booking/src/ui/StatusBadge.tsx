import type { Tone } from "@repo/ui/tokens";
import { badgeRecipe } from "@repo/ui/recipes";

export interface StatusBadgeProps {
  label: string;
  tone?: Tone;
}

// Domain-dumb status pill: the screen resolves a reservation's StatusTone to a
// @repo/ui Tone and hands over a plain label — this component knows no
// reservation vocabulary, only how to paint a semantic badge.
export function StatusBadge({ label, tone }: StatusBadgeProps) {
  return <span className={badgeRecipe({ tone })}>{label}</span>;
}
