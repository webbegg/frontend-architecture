<script setup lang="ts">
import { surfaceRecipe } from "@repo/ui/recipes";

defineProps<{
  padding?: "none" | "sm" | "md" | "lg";
}>();
</script>

<template>
  <div :class="surfaceRecipe({ padding })">
    <slot />
  </div>
</template>
