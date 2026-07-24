<script setup lang="ts">
import { containerRecipe } from "@repo/ui/recipes";

defineProps<{
  size?: "narrow" | "content" | "wide";
}>();
</script>

<template>
  <div :class="containerRecipe({ size })">
    <slot />
  </div>
</template>
