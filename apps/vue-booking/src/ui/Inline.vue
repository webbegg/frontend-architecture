<script setup lang="ts">
import type { Space } from "@repo/ui/tokens";
import { inlineRecipe } from "@repo/ui/recipes";

defineProps<{
  gap?: Space;
  wrap?: boolean;
}>();
</script>

<template>
  <div :class="inlineRecipe({ gap, wrap })">
    <slot />
  </div>
</template>
