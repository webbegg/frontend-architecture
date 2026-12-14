// Framework-dumb primitives (§11) shared by the admin screens. Props are
// @repo/ui/tokens types and plain strings/numbers; classes come from
// @repo/ui/recipes recipes only. The catalog-specific components (HotelCard,
// RoomCard, …) left with the catalog conversion.

export { View, type ViewProps } from "./View.js";
export { Text, type TextProps } from "./Text.js";
export { Button, type ButtonProps } from "./Button.js";
// Prototype (#37), not used by screens: Button on daisyUI classes.
export { DaisyButton, type DaisyButtonProps } from "./DaisyButton.js";
export { Link, type LinkProps } from "./Link.js";
export { Input, type InputProps } from "./Input.js";
export { Stack, type StackProps } from "./Stack.js";
export { Inline, type InlineProps } from "./Inline.js";
export { Container, type ContainerProps } from "./Container.js";
export { Surface, type SurfaceProps } from "./Surface.js";
export { Separator } from "./Separator.js";

export { StatusBadge, type StatusBadgeProps } from "./StatusBadge.js";
export { EmptyState, type EmptyStateProps } from "./EmptyState.js";
export { LoadingState, type LoadingStateProps } from "./LoadingState.js";
export { ErrorState, type ErrorStateProps } from "./ErrorState.js";
