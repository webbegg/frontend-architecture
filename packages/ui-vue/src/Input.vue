<script setup lang="ts">
import { inputRecipe } from "@repo/ui-recipes";

defineProps<{
  modelValue: string;
  id?: string;
  placeholder?: string;
  invalid?: boolean;
  type?: string;
}>();

const emit = defineEmits<{ "update:modelValue": [value: string] }>();

function handleInput(event: Event): void {
  emit("update:modelValue", (event.target as HTMLInputElement).value);
}
</script>

<template>
  <input
    :id="id"
    :type="type ?? 'text'"
    :value="modelValue"
    :placeholder="placeholder"
    :aria-invalid="invalid || undefined"
    :class="inputRecipe({ invalid })"
    @input="handleInput"
  />
</template>
