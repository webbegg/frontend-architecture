<script setup lang="ts">
import { textRecipe } from "@repo/ui/recipes";

// `for` forwards to the rendered element for `as="label"` — attrs fallthrough
// would work at runtime, but strictTemplates wants it declared.
defineProps<{
  as?: "p" | "span" | "h1" | "h2" | "h3" | "label";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  tone?: "neutral" | "muted" | "primary" | "success" | "warning" | "danger";
  weight?: "normal" | "medium" | "semibold";
  for?: string;
}>();
</script>

<template>
  <component
    :is="as ?? 'p'"
    :class="textRecipe({ size, tone, weight })"
    :for="$props.for"
  >
    <slot />
  </component>
</template>
