<script setup lang="ts">
import type { ComponentSize } from "@repo/ui-contracts";
import { buttonRecipe } from "@repo/ui-recipes";

defineProps<{
  tone?: "primary" | "neutral";
  size?: ComponentSize;
  type?: "button" | "submit";
  disabled?: boolean;
}>();

const emit = defineEmits<{ click: [event: MouseEvent] }>();
</script>

<template>
  <button
    :type="type ?? 'button'"
    :class="buttonRecipe({ tone, size })"
    :disabled="disabled"
    @click="emit('click', $event)"
  >
    <slot />
  </button>
</template>
