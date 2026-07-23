<script setup lang="ts">
import { computed } from "vue";

import type { IconName } from "@repo/ui-contracts";
import { amenityListRecipe } from "@repo/ui-recipes";

import Icon from "./Icon.vue";

const props = defineProps<{
  items: { icon: IconName; label: string }[];
  variant?: "compact" | "full";
}>();

const slots = computed(() => amenityListRecipe({ variant: props.variant }));
</script>

<template>
  <ul :class="slots.root()">
    <li v-for="item in items" :key="item.icon" :class="slots.item()">
      <Icon :name="item.icon" size="sm" :class="slots.icon()" />
      <span :class="slots.label()">{{ item.label }}</span>
    </li>
  </ul>
</template>
