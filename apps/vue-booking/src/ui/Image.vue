<script setup lang="ts">
import { imageRecipe } from "@repo/ui/recipes";

defineProps<{
  src: string;
  alt: string;
}>();
</script>

<template>
  <img :src="src" :alt="alt" :class="imageRecipe()" />
</template>
