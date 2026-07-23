// 12 primitives + 10 booking components (§11). Domain-dumb: props are
// @repo/ui-contracts types and plain strings/numbers; classes come from
// @repo/ui-recipes recipes only.

export { View, type ViewProps } from "./View.js";
export { Text, type TextProps } from "./Text.js";
export { Image, type ImageProps } from "./Image.js";
export { Icon, type IconProps } from "./Icon.js";
export { Button, type ButtonProps } from "./Button.js";
export { Link, type LinkProps } from "./Link.js";
export { Input, type InputProps } from "./Input.js";
export { Stack, type StackProps } from "./Stack.js";
export { Inline, type InlineProps } from "./Inline.js";
export { Container, type ContainerProps } from "./Container.js";
export { Surface, type SurfaceProps } from "./Surface.js";
export { Separator } from "./Separator.js";

export { DateInput, type DateInputProps } from "./DateInput.js";
export {
  GuestSelector,
  type GuestSelectorProps,
  type GuestSelectorValue,
} from "./GuestSelector.js";
export {
  HotelCard,
  type HotelCardAmenity,
  type HotelCardProps,
} from "./HotelCard.js";
export { HotelGallery, type HotelGalleryProps } from "./HotelGallery.js";
export {
  AmenityList,
  type AmenityListItem,
  type AmenityListProps,
} from "./AmenityList.js";
export { RoomCard, type RoomCardProps } from "./RoomCard.js";
export { EmptyState, type EmptyStateProps } from "./EmptyState.js";
export { LoadingState, type LoadingStateProps } from "./LoadingState.js";
export { ErrorState, type ErrorStateProps } from "./ErrorState.js";
export { StarRating, type StarRatingProps } from "./StarRating.js";
