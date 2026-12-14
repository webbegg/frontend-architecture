<script setup lang="ts">
import { imageRecipe } from "@repo/ui/recipes";

import { withBase } from "./with-base.js";

defineProps<{
  src: string;
  alt: string;
}>();
</script>

<template>
  <img :src="withBase(src)" :alt="alt" :class="imageRecipe()" />
</template>
