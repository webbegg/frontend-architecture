<script setup lang="ts">
import { computed } from "vue";

import { useQuery } from "@tanstack/vue-query";

import type { ApiError } from "../shared/index.js";
import {
  AmenityList,
  Container,
  ErrorState,
  HotelGallery,
  Inline,
  Link,
  LoadingState,
  RoomCard,
  Separator,
  Stack,
  StarRating,
  Text,
} from "@repo/ui-vue";

import type { HotelId } from "../../domain/hotel.js";
import type { SearchCriteria } from "../../domain/search-criteria.js";
import {
  apiErrorToDisplay,
  encodeSearchCriteria,
  formatTripContext,
  hotelToDetailsHeaderProps,
  roomTypeToCardProps,
} from "../shared/index.js";
import { useHotelCatalog } from "./context.js";

const props = defineProps<{
  hotelId: HotelId;
  criteria: SearchCriteria | null;
}>();

const { queries } = useHotelCatalog();

const { data, error, isPending, refetch } = useQuery(
  computed(() => queries.detail(props.hotelId)),
);

const backLink = computed(() =>
  props.criteria
    ? {
        href: `/search?${new URLSearchParams(encodeSearchCriteria(props.criteria)).toString()}`,
        label: "← Back to results",
      }
    : { href: "/", label: "← Back to search" },
);

const errorDisplay = computed(() =>
  error.value ? apiErrorToDisplay(error.value as unknown as ApiError) : null,
);

const header = computed(() =>
  data.value ? hotelToDetailsHeaderProps(data.value.hotel) : null,
);

// ADR 0001 echo: displayed, never used to filter.
const tripContext = computed(() =>
  props.criteria ? formatTripContext(props.criteria) : null,
);
</script>

<template>
  <Container size="content">
    <Stack gap="lg">
      <Link :href="backLink.href">{{ backLink.label }}</Link>

      <LoadingState v-if="isPending" label="Loading hotel…" />
      <template v-else-if="errorDisplay">
        <ErrorState
          v-if="errorDisplay.flavor === 'not-found'"
          :title="errorDisplay.title"
          :message="errorDisplay.message"
          action-label="Go home"
          action-href="/"
        />
        <ErrorState
          v-else
          :title="errorDisplay.title"
          :message="errorDisplay.message"
          action-label="Retry"
          @action="refetch()"
        />
      </template>
      <template v-else-if="data && header">
        <Stack gap="xs">
          <Inline gap="sm">
            <Text as="h1" size="xl">{{ header.name }}</Text>
            <StarRating :rating="header.starRating" />
          </Inline>
          <Text as="span" size="sm" tone="muted">{{ header.addressLine }}</Text>
          <Text v-if="tripContext" as="span" size="sm" tone="muted">
            {{ tripContext }}
          </Text>
        </Stack>

        <HotelGallery :images="data.hotel.images" :alt="data.hotel.name" />
        <Text>{{ data.hotel.description }}</Text>

        <Separator />
        <AmenityList :items="header.amenities" variant="full" />
        <Separator />

        <Stack gap="md">
          <Text as="h2" size="lg" weight="semibold">Room types</Text>
          <RoomCard
            v-for="roomType in data.roomTypes"
            :key="roomType.id"
            v-bind="roomTypeToCardProps(roomType)"
          />
        </Stack>
      </template>
    </Stack>
  </Container>
</template>
