<script setup lang="ts">
import { emptyStateRecipe } from "@repo/ui-recipes";

defineProps<{
  title: string;
  message: string;
}>();

const slots = emptyStateRecipe();
</script>

<template>
  <div :class="slots.root()">
    <span :class="slots.title()">{{ title }}</span>
    <span :class="slots.message()">{{ message }}</span>
  </div>
</template>
