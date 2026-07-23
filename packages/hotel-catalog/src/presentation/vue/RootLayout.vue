<script setup lang="ts">
import { Container, Link, Separator, Text } from "@repo/ui-vue";

defineProps<{
  appName: string;
}>();
</script>

<template>
  <div class="min-h-dvh">
    <header>
      <Container size="wide" class="py-4">
        <Link href="/" variant="unstyled">
          <Text as="span" size="lg" weight="semibold">{{ appName }}</Text>
        </Link>
      </Container>
      <Separator />
    </header>
    <main class="py-8">
      <slot />
    </main>
  </div>
</template>
