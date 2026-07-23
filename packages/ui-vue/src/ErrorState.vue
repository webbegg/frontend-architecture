<script setup lang="ts">
import { errorStateRecipe } from "@repo/ui-recipes";

import Button from "./Button.vue";
import Link from "./Link.vue";

defineProps<{
  title: string;
  message: string;
  actionLabel?: string;
  actionHref?: string;
}>();

const emit = defineEmits<{ action: [] }>();

const slots = errorStateRecipe();
</script>

<template>
  <div :class="slots.root()" role="alert">
    <span :class="slots.title()">{{ title }}</span>
    <span :class="slots.message()">{{ message }}</span>
    <div v-if="actionLabel" :class="slots.actions()">
      <Link v-if="actionHref" :href="actionHref">{{ actionLabel }}</Link>
      <Button v-else @click="emit('action')">{{ actionLabel }}</Button>
    </div>
  </div>
</template>
