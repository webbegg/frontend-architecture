<script setup lang="ts">
import type { IconName } from "@repo/ui/tokens";
import { hotelCardRecipe } from "@repo/ui/recipes";

import AmenityList from "./AmenityList.vue";
import StarRating from "./StarRating.vue";
import { withBase } from "./with-base.js";

defineProps<{
  name: string;
  locationLabel: string;
  starRating: 1 | 2 | 3 | 4 | 5;
  imageSrc: string;
  imageAlt: string;
  amenities: { icon: IconName; label: string }[];
  href: string;
}>();

const slots = hotelCardRecipe();
</script>

<template>
  <a :href="withBase(href)" :class="slots.root()">
    <img :src="withBase(imageSrc)" :alt="imageAlt" :class="slots.image()" />
    <div :class="slots.body()">
      <span :class="slots.name()">{{ name }}</span>
      <span :class="slots.location()">{{ locationLabel }}</span>
      <StarRating :rating="starRating" />
      <AmenityList :items="amenities" variant="compact" />
    </div>
  </a>
</template>
