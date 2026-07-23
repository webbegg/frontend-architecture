<script setup lang="ts">
import { starRatingRecipe } from "@repo/ui-recipes";

import Icon from "./Icon.vue";

defineProps<{
  rating: 1 | 2 | 3 | 4 | 5;
}>();

const slots = starRatingRecipe();
</script>

<template>
  <div :class="slots.root()" role="img" :aria-label="`${rating} out of 5 stars`">
    <Icon
      v-for="index in 5"
      :key="index"
      name="star"
      size="sm"
      fill
      :class="slots.star({ filled: index <= rating })"
    />
  </div>
</template>
