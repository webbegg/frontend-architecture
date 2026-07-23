<script setup lang="ts">
import { computed } from "vue";

import { useQuery } from "@tanstack/vue-query";

import type { ApiError } from "../shared/index.js";
import {
  Container,
  EmptyState,
  ErrorState,
  HotelCard,
  Link,
  LoadingState,
  Stack,
  Text,
} from "@repo/ui-vue";

import type { Hotel } from "../../domain/hotel.js";
import type { SearchCriteria } from "../../domain/search-criteria.js";
import {
  apiErrorToDisplay,
  encodeSearchCriteria,
  formatTripContext,
  hotelToCardProps,
} from "../shared/index.js";
import { useHotelCatalog } from "./context.js";

const props = defineProps<{
  criteria: SearchCriteria;
}>();

const { queries } = useHotelCatalog();

const { data, error, isPending, refetch } = useQuery(
  computed(() => queries.search(props.criteria)),
);

const editSearchHref = computed(
  () =>
    `/?${new URLSearchParams(encodeSearchCriteria(props.criteria)).toString()}`,
);

const tripContext = computed(() => formatTripContext(props.criteria));

// queryFns reject with normalized ApiError (queries.ts) — the cast just
// restores what TanStack's default Error typing erased.
const errorDisplay = computed(() =>
  error.value ? apiErrorToDisplay(error.value as unknown as ApiError) : null,
);

function toCard(hotel: Hotel) {
  const { detailsHref, ...rest } = hotelToCardProps(hotel, props.criteria);
  return { ...rest, href: detailsHref };
}
</script>

<template>
  <Container size="content">
    <Stack gap="lg">
      <Stack gap="xs">
        <Text as="h1" size="xl">{{ props.criteria.destination }}</Text>
        <Text as="span" size="sm" tone="muted">{{ tripContext }}</Text>
        <Link :href="editSearchHref">Edit search</Link>
      </Stack>

      <LoadingState v-if="isPending" label="Searching hotels…" />
      <ErrorState
        v-else-if="errorDisplay"
        :title="errorDisplay.title"
        :message="errorDisplay.message"
        action-label="Retry"
        @action="refetch()"
      />
      <EmptyState
        v-else-if="!data || data.length === 0"
        title="No hotels found"
        message="Try searching for a different destination."
      />
      <Stack v-else gap="md">
        <HotelCard
          v-for="hotel in data"
          :key="hotel.id"
          v-bind="toCard(hotel)"
        />
      </Stack>
    </Stack>
  </Container>
</template>
