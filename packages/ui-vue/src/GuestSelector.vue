<script lang="ts">
export interface GuestCount {
  adults: number;
  children: number;
  rooms: number;
}
</script>

<script setup lang="ts">
import { guestSelectorRecipe } from "@repo/ui-recipes";

import Icon from "./Icon.vue";

const props = defineProps<{
  modelValue: GuestCount;
}>();

const emit = defineEmits<{ "update:modelValue": [value: GuestCount] }>();

const rows = [
  { key: "adults", label: "Adults", min: 1 },
  { key: "children", label: "Children", min: 0 },
  { key: "rooms", label: "Rooms", min: 1 },
] as const;

const slots = guestSelectorRecipe();

function step(key: keyof GuestCount, delta: number, min: number): void {
  emit("update:modelValue", {
    ...props.modelValue,
    [key]: Math.max(min, props.modelValue[key] + delta),
  });
}
</script>

<template>
  <div :class="slots.root()">
    <div v-for="row in rows" :key="row.key" :class="slots.row()">
      <span :class="slots.label()">{{ row.label }}</span>
      <div :class="slots.controls()">
        <button
          type="button"
          :class="slots.stepper()"
          :disabled="modelValue[row.key] <= row.min"
          :aria-label="`Decrease ${row.label.toLowerCase()}`"
          @click="step(row.key, -1, row.min)"
        >
          <Icon name="minus" size="sm" />
        </button>
        <span :class="slots.value()">{{ modelValue[row.key] }}</span>
        <button
          type="button"
          :class="slots.stepper()"
          :aria-label="`Increase ${row.label.toLowerCase()}`"
          @click="step(row.key, 1, row.min)"
        >
          <Icon name="plus" size="sm" />
        </button>
      </div>
    </div>
  </div>
</template>
