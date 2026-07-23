// Framework-free UI vocabulary (§11) — no React or Vue types in here.

export type Space = "none" | "xs" | "sm" | "md" | "lg" | "xl";

export type Tone = "neutral" | "primary" | "success" | "warning" | "danger";

export type ComponentSize = "sm" | "md" | "lg";

// Closed union: the 6 amenity icons plus the slice's chrome icons. Lucide is
// consumed only inside the two Icon implementations, behind this name.
export type IconName =
  | "wifi"
  | "pool"
  | "spa"
  | "parking"
  | "gym"
  | "restaurant"
  | "star"
  | "chevron-left"
  | "minus"
  | "plus";
