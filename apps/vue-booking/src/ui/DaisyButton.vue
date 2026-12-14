<script setup lang="ts">
// Prototype (#38): the same props as Button, styled only by daisyUI classes
// from @repo/ui/daisy. Not used by any screen; see the side-by-side page at
// /prototype/buttons.html in dev.
import { daisyButtonClass, type ButtonTone } from "@repo/ui/daisy";
import type { ComponentSize } from "@repo/ui/tokens";

defineProps<{
  tone?: ButtonTone;
  size?: ComponentSize;
  type?: "button" | "submit";
  disabled?: boolean;
}>();

const emit = defineEmits<{ click: [event: MouseEvent] }>();
</script>

<template>
  <button
    :type="type ?? 'button'"
    :class="daisyButtonClass({ tone, size })"
    :disabled="disabled"
    @click="emit('click', $event)"
  >
    <slot />
  </button>
</template>
