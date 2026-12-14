<script setup lang="ts">
import { linkRecipe } from "@repo/ui/recipes";

import { withBase } from "./with-base.js";

defineProps<{
  href: string;
  variant?: "inline" | "unstyled";
}>();
</script>

<template>
  <a :href="withBase(href)" :class="linkRecipe({ variant })">
    <slot />
  </a>
</template>
