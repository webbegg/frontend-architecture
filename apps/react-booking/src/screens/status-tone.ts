import type { StatusTone } from "@repo/reservations/presentation";

// The presentation StatusTone maps onto a @repo/ui badge Tone slot here, at the
// app edge — never in the domain. Typed against the badge's literal tones rather
// than @repo/ui's `Tone`, because app-screens may not import @repo/ui directly
// (boundary matrix); the StatusBadge accepts these literals structurally.
// Exhaustive over StatusTone — a new tone is a compile error. Shared by the
// list and detail screens so the mapping can't drift between them.
export const badgeToneFor: Record<StatusTone, "success" | "neutral"> = {
  positive: "success",
  muted: "neutral",
};
