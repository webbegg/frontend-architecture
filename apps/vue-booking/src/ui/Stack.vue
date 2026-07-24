<script setup lang="ts">
import type { Space } from "@repo/ui/tokens";
import { stackRecipe } from "@repo/ui/recipes";

defineProps<{
  gap?: Space;
}>();
</script>

<template>
  <div :class="stackRecipe({ gap })">
    <slot />
  </div>
</template>
