<script setup lang="ts">
// Side-by-side grid for the daisyUI Button prototype (#38): every tone and size,
// today's recipe Button next to the daisyUI one. packages/e2e's
// button-parity script finds them by the pair-* and variant-* classes.
import { Button, DaisyButton } from "../../ui";

const tones = ["primary", "neutral"] as const;
const sizes = ["sm", "md", "lg"] as const;
</script>

<template>
  <main style="padding: 24px; display: grid; gap: 16px">
    <h1 style="font-weight: 600">Vue · recipe vs daisyUI</h1>
    <div style="display: flex; gap: 16px; opacity: 0.7">
      <code style="width: 120px" />
      <code
        v-for="h in ['recipe', 'daisyUI', 'recipe off', 'daisyUI off']"
        :key="h"
        style="width: 110px"
        >{{ h }}</code
      >
    </div>
    <template v-for="tone in tones" :key="tone">
      <div
        v-for="size in sizes"
        :key="size"
        :class="`pair-${tone}-${size}`"
        style="display: flex; gap: 16px; align-items: center"
      >
        <code style="width: 120px">{{ tone }} {{ size }}</code>
        <span class="variant-recipe"
          ><Button :tone="tone" :size="size">Book now</Button></span
        >
        <span class="variant-daisy"
          ><DaisyButton :tone="tone" :size="size">Book now</DaisyButton></span
        >
        <span class="variant-recipe-disabled"
          ><Button :tone="tone" :size="size" disabled>Book now</Button></span
        >
        <span class="variant-daisy-disabled"
          ><DaisyButton :tone="tone" :size="size" disabled
            >Book now</DaisyButton
          ></span
        >
      </div>
    </template>
  </main>
</template>
