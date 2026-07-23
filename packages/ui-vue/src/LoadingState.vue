<script setup lang="ts">
import { loadingStateRecipe } from "@repo/ui-recipes";

defineProps<{
  label?: string;
}>();

const slots = loadingStateRecipe();
</script>

<template>
  <div :class="slots.root()" role="status">
    <div :class="slots.spinner()" aria-hidden="true" />
    <span :class="slots.label()">{{ label ?? "Loading…" }}</span>
  </div>
</template>
