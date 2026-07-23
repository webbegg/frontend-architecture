<script setup lang="ts">
import type { Component } from "vue";

import type { ComponentSize, IconName } from "@repo/ui-contracts";
import { iconRecipe } from "@repo/ui-recipes";
import {
  ChevronLeft,
  Dumbbell,
  Flower2,
  Minus,
  Plus,
  SquareParking,
  Star,
  UtensilsCrossed,
  Waves,
  Wifi,
} from "lucide-vue-next";

defineProps<{
  name: IconName;
  size?: ComponentSize;
  fill?: boolean; // solid glyph (currentColor) — StarRating's filled stars
}>();

// Lucide lives ONLY behind this closed map (§11) — the rest of the codebase
// speaks IconName.
const icons: Record<IconName, Component> = {
  wifi: Wifi,
  pool: Waves,
  spa: Flower2,
  parking: SquareParking,
  gym: Dumbbell,
  restaurant: UtensilsCrossed,
  star: Star,
  "chevron-left": ChevronLeft,
  minus: Minus,
  plus: Plus,
};
</script>

<template>
  <component
    :is="icons[name]"
    :class="iconRecipe({ size })"
    v-bind="fill ? { fill: 'currentColor' } : {}"
    aria-hidden="true"
  />
</template>
