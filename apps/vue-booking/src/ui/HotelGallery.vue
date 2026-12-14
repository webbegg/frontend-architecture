<script setup lang="ts">
import { ref, watch } from "vue";

import { hotelGalleryRecipe } from "@repo/ui/recipes";

import { withBase } from "./with-base.js";

const props = defineProps<{
  images: string[];
  alt: string;
}>();

const heroIndex = ref(0);

watch(
  () => props.images,
  () => {
    heroIndex.value = 0;
  },
);

const slots = hotelGalleryRecipe();
</script>

<template>
  <div :class="slots.root()">
    <img
      :src="withBase(images[heroIndex] ?? '')"
      :alt="alt"
      :class="slots.hero()"
    />
    <div v-if="images.length > 1" :class="slots.thumbs()">
      <!-- overflow-hidden/p-0 are layout-only: the recipe's thumb slot styles
           the tile, the inner img just fills it. -->
      <button
        v-for="(image, index) in images"
        :key="image"
        type="button"
        class="overflow-hidden p-0"
        :class="slots.thumb({ selected: index === heroIndex })"
        :aria-label="`Show image ${index + 1} of ${images.length}`"
        :aria-pressed="index === heroIndex"
        @click="heroIndex = index"
      >
        <img :src="withBase(image)" alt="" class="size-full object-cover" />
      </button>
    </div>
  </div>
</template>
