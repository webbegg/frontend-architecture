<script setup lang="ts">
import { linkRecipe } from "@repo/ui/recipes";

defineProps<{
  href: string;
  variant?: "inline" | "unstyled";
}>();
</script>

<template>
  <a :href="href" :class="linkRecipe({ variant })">
    <slot />
  </a>
</template>
