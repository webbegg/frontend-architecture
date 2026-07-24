<script setup lang="ts">
import { RouterView } from "vue-router";

import { RootLayout } from "../screens";
</script>

<template>
  <RootLayout app-name="Vue Booking">
    <RouterView />
  </RootLayout>
</template>
