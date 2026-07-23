<script setup lang="ts">
import type { Space } from "@repo/ui-contracts";
import { stackRecipe } from "@repo/ui-recipes";

defineProps<{
  gap?: Space;
}>();
</script>

<template>
  <div :class="stackRecipe({ gap })">
    <slot />
  </div>
</template>
