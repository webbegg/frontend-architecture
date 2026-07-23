<script setup lang="ts">
import { dateInputRecipe } from "@repo/ui-recipes";

defineProps<{
  modelValue: string;
  id?: string;
  invalid?: boolean;
}>();

const emit = defineEmits<{ "update:modelValue": [value: string] }>();

function handleInput(event: Event): void {
  emit("update:modelValue", (event.target as HTMLInputElement).value);
}
</script>

<template>
  <input
    :id="id"
    type="date"
    :value="modelValue"
    :aria-invalid="invalid || undefined"
    :class="dateInputRecipe({ invalid })"
    @input="handleInput"
  />
</template>
