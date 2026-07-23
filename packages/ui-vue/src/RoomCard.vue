<script setup lang="ts">
import { roomCardRecipe } from "@repo/ui-recipes";

defineProps<{
  name: string;
  description: string;
  sleepsLabel: string;
  bedConfig: string;
}>();

const slots = roomCardRecipe();
</script>

<template>
  <div :class="slots.root()">
    <div :class="slots.header()">
      <span :class="slots.name()">{{ name }}</span>
      <span :class="slots.capacity()">{{ sleepsLabel }}</span>
    </div>
    <span :class="slots.bed()">{{ bedConfig }}</span>
    <span :class="slots.description()">{{ description }}</span>
  </div>
</template>
