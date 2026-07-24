<script setup lang="ts">
import { computed } from "vue";

import { useQuery } from "@tanstack/vue-query";

import type { ApiError } from "@repo/hotel-catalog/presentation";
import {
  AmenityList,
  Button,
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
} from "../ui";

import type { HotelId, SearchCriteria } from "@repo/hotel-catalog/domain";
import {
  apiErrorToDisplay,
  encodeSearchCriteria,
  formatTripContext,
  hotelToDetailsHeaderProps,
  roomTypeToCardProps,
} from "@repo/hotel-catalog/presentation";
import { formatMoney } from "@repo/reservations/presentation";
import { useHotelCatalog } from "./context.js";
import { useReservations } from "./reservations-context.js";

const props = defineProps<{
  hotelId: HotelId;
  criteria: SearchCriteria | null;
  // Router-agnostic navigation seam (cf. SearchScreen.onSubmitNavigate).
  onNavigate: (path: string) => void;
}>();

const { queries } = useHotelCatalog();
const { rateForRoom } = useReservations();

// Each room quotes its frozen nightly rate from the customer app's price origin
// (bootstrap/room-rates) — the catalog carries no price.
function priceLabel(roomTypeId: string): string {
  return formatMoney(rateForRoom(roomTypeId));
}

// Select → the booking flow, carrying the Trip Context in the query string.
// With no dates on this page (a direct link), booking has no Trip Context to
// freeze, so we bounce to search to choose dates first (#21's no-dates call).
function selectRoom(roomTypeId: string): void {
  if (!props.criteria) {
    props.onNavigate("/");
    return;
  }
  const query = new URLSearchParams(
    encodeSearchCriteria(props.criteria),
  ).toString();
  props.onNavigate(`/hotels/${props.hotelId}/book/${roomTypeId}?${query}`);
}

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
          <Stack v-for="roomType in data.roomTypes" :key="roomType.id" gap="sm">
            <RoomCard v-bind="roomTypeToCardProps(roomType)" />
            <Inline gap="sm" class="items-center justify-between">
              <Text as="span" weight="semibold">
                {{ priceLabel(roomType.id) }}
                <Text as="span" size="sm" tone="muted">/ night</Text>
              </Text>
              <Button tone="primary" size="sm" @click="selectRoom(roomType.id)">
                Select
              </Button>
            </Inline>
          </Stack>
        </Stack>
      </template>
    </Stack>
  </Container>
</template>
