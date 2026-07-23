<script setup lang="ts">
import { viewRecipe } from "@repo/ui-recipes";
</script>

<template>
  <div :class="viewRecipe()">
    <slot />
  </div>
</template>
