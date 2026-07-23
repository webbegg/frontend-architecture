<script setup lang="ts">
import { RouterView } from "vue-router";

import { RootLayout } from "@repo/hotel-catalog/presentation/vue";
</script>

<template>
  <RootLayout app-name="Vue Booking">
    <RouterView />
  </RootLayout>
</template>
