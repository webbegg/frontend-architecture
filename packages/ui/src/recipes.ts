import { tv } from "tailwind-variants";

// One recipe per component (§11), shared verbatim by ui-react and ui-vue —
// this file IS the visual parity between the two implementations.
// Semantic tokens only; implementation colors are banned.

/* ---------------------------------- primitives --------------------------- */

export const viewRecipe = tv({ base: "" });

export const textRecipe = tv({
  base: "",
  variants: {
    size: {
      xs: "text-xs",
      sm: "text-sm",
      md: "text-base",
      lg: "text-lg",
      xl: "text-2xl font-semibold",
    },
    tone: {
      neutral: "text-foreground",
      muted: "text-muted",
      primary: "text-primary",
      success: "text-success",
      warning: "text-warning",
      danger: "text-danger",
    },
    weight: {
      normal: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
    },
  },
  defaultVariants: { size: "md", tone: "neutral", weight: "normal" },
});

export const imageRecipe = tv({
  base: "block max-w-full object-cover",
});

export const iconRecipe = tv({
  base: "inline-block shrink-0",
  variants: {
    size: { sm: "size-4", md: "size-5", lg: "size-6" },
  },
  defaultVariants: { size: "md" },
});

export const buttonRecipe = tv({
  base: "inline-flex cursor-pointer items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50",
  variants: {
    tone: {
      primary: "bg-primary text-primary-foreground hover:opacity-90",
      neutral:
        "border border-border bg-surface text-foreground hover:bg-surface-hover",
    },
    size: {
      sm: "h-8 px-3 text-sm",
      md: "h-10 px-4 text-sm",
      lg: "h-11 px-6 text-base",
    },
  },
  defaultVariants: { tone: "primary", size: "md" },
});

export const linkRecipe = tv({
  base: "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
  variants: {
    variant: {
      inline: "text-primary underline-offset-4 hover:underline",
      unstyled: "block text-inherit no-underline",
    },
  },
  defaultVariants: { variant: "inline" },
});

export const inputRecipe = tv({
  base: "h-10 w-full rounded-md border border-border bg-surface px-3 text-base text-foreground placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary",
  variants: {
    invalid: { true: "border-danger focus-visible:outline-danger" },
  },
});

export const stackRecipe = tv({
  base: "flex flex-col",
  variants: {
    gap: {
      none: "gap-0",
      xs: "gap-1",
      sm: "gap-2",
      md: "gap-4",
      lg: "gap-6",
      xl: "gap-8",
    },
  },
  defaultVariants: { gap: "md" },
});

export const inlineRecipe = tv({
  base: "flex flex-row items-center",
  variants: {
    gap: {
      none: "gap-0",
      xs: "gap-1",
      sm: "gap-2",
      md: "gap-4",
      lg: "gap-6",
      xl: "gap-8",
    },
    wrap: { true: "flex-wrap" },
  },
  defaultVariants: { gap: "md" },
});

export const containerRecipe = tv({
  base: "mx-auto w-full px-4",
  variants: {
    size: {
      narrow: "max-w-md",
      content: "max-w-3xl",
      wide: "max-w-5xl",
    },
  },
  defaultVariants: { size: "content" },
});

export const surfaceRecipe = tv({
  base: "rounded-lg border border-border bg-surface",
  variants: {
    padding: { none: "p-0", sm: "p-3", md: "p-6", lg: "p-8" },
  },
  defaultVariants: { padding: "md" },
});

export const separatorRecipe = tv({
  base: "border-0 border-t border-border",
});

// Semantic status pill (§11): the app-ui badge maps a presentation StatusTone
// onto one of these Tone slots — the domain status never carries a color.
export const badgeRecipe = tv({
  base: "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium",
  variants: {
    tone: {
      neutral: "bg-surface-hover text-muted",
      primary: "bg-selected text-primary",
      success: "bg-success/15 text-success",
      warning: "bg-warning/15 text-warning",
      danger: "bg-danger/15 text-danger",
    },
  },
  defaultVariants: { tone: "neutral" },
});

/* ------------------------------ booking components ----------------------- */

export const dateInputRecipe = tv({
  base: "h-10 w-full rounded-md border border-border bg-surface px-3 text-base text-foreground scheme-light focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary dark:scheme-dark",
  variants: {
    invalid: { true: "border-danger focus-visible:outline-danger" },
  },
});

export const guestSelectorRecipe = tv({
  slots: {
    root: "flex flex-col gap-2",
    row: "flex items-center justify-between gap-4",
    label: "text-sm text-foreground",
    controls: "flex items-center gap-2",
    stepper:
      "inline-flex size-8 cursor-pointer items-center justify-center rounded-md border border-border bg-surface text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-40",
    value: "w-6 text-center text-sm font-medium tabular-nums",
  },
});

export const hotelCardRecipe = tv({
  slots: {
    root: "flex flex-row gap-4 overflow-hidden rounded-lg border border-border bg-surface transition-colors hover:bg-surface-hover",
    image: "h-32 w-44 shrink-0 object-cover",
    body: "flex min-w-0 flex-col justify-center gap-1 py-3 pr-4",
    name: "truncate text-lg font-semibold text-foreground",
    location: "text-sm text-muted",
  },
});

export const hotelGalleryRecipe = tv({
  slots: {
    root: "flex flex-col gap-2",
    hero: "aspect-[16/9] w-full rounded-lg border border-border object-cover",
    thumbs: "flex flex-row gap-2 overflow-x-auto",
    thumb:
      "h-16 w-24 shrink-0 cursor-pointer rounded-md border border-border object-cover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary",
  },
  variants: {
    selected: {
      true: { thumb: "border-2 border-primary" },
    },
  },
});

export const amenityListRecipe = tv({
  slots: {
    root: "flex flex-row flex-wrap items-center",
    item: "flex items-center text-muted",
    icon: "shrink-0",
    label: "text-sm",
  },
  variants: {
    variant: {
      // Results card: icons only, labels for assistive tech.
      compact: {
        root: "gap-2",
        item: "gap-0",
        label: "sr-only",
      },
      // Details: icon + visible label pairs.
      full: {
        root: "gap-x-5 gap-y-2",
        item: "gap-1.5",
        label: "",
      },
    },
  },
  defaultVariants: { variant: "full" },
});

export const roomCardRecipe = tv({
  slots: {
    root: "flex flex-col gap-1 rounded-lg border border-border bg-surface p-4",
    header: "flex items-baseline justify-between gap-4",
    name: "text-base font-semibold text-foreground",
    capacity: "shrink-0 text-sm text-muted",
    bed: "text-sm text-foreground",
    description: "text-sm text-muted",
  },
});

export const emptyStateRecipe = tv({
  slots: {
    root: "flex flex-col items-center gap-2 py-16 text-center",
    title: "text-lg font-semibold text-foreground",
    message: "text-sm text-muted",
  },
});

export const loadingStateRecipe = tv({
  slots: {
    root: "flex flex-col items-center gap-3 py-16",
    spinner:
      "size-6 animate-spin rounded-full border-2 border-border border-t-primary",
    label: "text-sm text-muted",
  },
});

export const errorStateRecipe = tv({
  slots: {
    root: "flex flex-col items-center gap-2 py-16 text-center",
    title: "text-lg font-semibold text-foreground",
    message: "text-sm text-muted",
    actions: "mt-2 flex items-center gap-3",
  },
});

export const starRatingRecipe = tv({
  slots: {
    root: "flex flex-row items-center gap-0.5",
    star: "",
  },
  variants: {
    filled: {
      true: { star: "text-warning" },
      false: { star: "text-border" },
    },
  },
});
