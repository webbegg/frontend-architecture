// Vue implementations of the shared UI vocabulary — every component applies
// its recipe from @repo/ui/recipes and stays domain-dumb (§11).

/* ---------------------------------- primitives --------------------------- */
export { default as View } from "./View.vue";
export { default as Text } from "./Text.vue";
export { default as Image } from "./Image.vue";
export { default as Icon } from "./Icon.vue";
export { default as Button } from "./Button.vue";
// Prototype (#38), not used by screens: Button on daisyUI classes.
export { default as DaisyButton } from "./DaisyButton.vue";
export { default as Link } from "./Link.vue";
export { default as Input } from "./Input.vue";
export { default as Stack } from "./Stack.vue";
export { default as Inline } from "./Inline.vue";
export { default as Container } from "./Container.vue";
export { default as Surface } from "./Surface.vue";
export { default as Separator } from "./Separator.vue";

/* ------------------------------ booking components ----------------------- */
export { default as DateInput } from "./DateInput.vue";
export { default as GuestSelector } from "./GuestSelector.vue";
export type { GuestCount } from "./GuestSelector.vue";
export { default as HotelCard } from "./HotelCard.vue";
export { default as HotelGallery } from "./HotelGallery.vue";
export { default as AmenityList } from "./AmenityList.vue";
export { default as RoomCard } from "./RoomCard.vue";
export { default as EmptyState } from "./EmptyState.vue";
export { default as LoadingState } from "./LoadingState.vue";
export { default as ErrorState } from "./ErrorState.vue";
export { default as StarRating } from "./StarRating.vue";
