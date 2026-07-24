<script setup lang="ts">
import { computed } from "vue";

import { useQuery } from "@tanstack/vue-query";

import {
  Container,
  ErrorState,
  Inline,
  Link,
  LoadingState,
  Separator,
  Stack,
  Surface,
  Text,
} from "../ui";

import type { ReservationId } from "@repo/reservations/domain";
import type { ApiError, StatusTone } from "@repo/reservations/presentation";
import {
  apiErrorToDisplay,
  reservationToDetailProps,
} from "@repo/reservations/presentation";
import { useReservations } from "./reservations-context.js";

const props = defineProps<{
  id: ReservationId;
}>();

const { queries } = useReservations();

// The shared confirmation view, keyed by the server-minted id (routes.ts): the
// customer lands here straight after create, but it renders any reservation by
// id, so it reflects a later cancellation too.
const { data, error, isPending, refetch } = useQuery(
  computed(() => queries.detail(props.id)),
);

const errorDisplay = computed(() =>
  error.value ? apiErrorToDisplay(error.value as unknown as ApiError) : null,
);

const details = computed(() =>
  data.value ? reservationToDetailProps(data.value) : null,
);

const toneMap: Record<StatusTone, "success" | "muted"> = {
  positive: "success",
  muted: "muted",
};
</script>

<template>
  <Container size="content">
    <Stack gap="lg">
      <LoadingState v-if="isPending" label="Loading reservation…" />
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
      <template v-else-if="details">
        <Stack gap="xs">
          <Text
            v-if="details.cancellation === null"
            as="h1"
            size="xl"
            tone="success"
          >
            Your booking is confirmed
          </Text>
          <Text v-else as="h1" size="xl">Reservation</Text>
          <Inline gap="sm">
            <Text as="span" tone="muted">Reference</Text>
            <Text as="span" weight="semibold">{{ details.reference }}</Text>
            <Text as="span" size="sm" :tone="toneMap[details.status.tone]">
              {{ details.status.label }}
            </Text>
          </Inline>
        </Stack>

        <Surface padding="lg">
          <Stack gap="sm">
            <Text as="h2" size="lg" weight="semibold">{{ details.hotelName }}</Text>
            <Text as="span" size="sm" tone="muted">{{ details.locationLabel }}</Text>
            <Separator />

            <Inline gap="sm" class="justify-between">
              <Text as="span" size="sm" tone="muted">Room</Text>
              <Text as="span" size="sm">{{ details.roomTypeName }} · {{ details.bedConfig }}</Text>
            </Inline>
            <Inline gap="sm" class="justify-between">
              <Text as="span" size="sm" tone="muted">Dates</Text>
              <Text as="span" size="sm">{{ details.stayDates }} · {{ details.nights }}</Text>
            </Inline>
            <Inline gap="sm" class="justify-between">
              <Text as="span" size="sm" tone="muted">Guest</Text>
              <Text as="span" size="sm">{{ details.guestName }}</Text>
            </Inline>
            <Inline gap="sm" class="justify-between">
              <Text as="span" size="sm" tone="muted">Email</Text>
              <Text as="span" size="sm">{{ details.guestEmail }}</Text>
            </Inline>
            <Inline gap="sm" class="justify-between">
              <Text as="span" size="sm" tone="muted">Phone</Text>
              <Text as="span" size="sm">{{ details.guestPhone }}</Text>
            </Inline>
            <Separator />
            <Inline gap="sm" class="justify-between">
              <Text as="span" size="sm" tone="muted">{{ details.pricePerNight }} / night</Text>
              <Text as="span" weight="semibold">{{ details.total }}</Text>
            </Inline>
          </Stack>
        </Surface>

        <Surface v-if="details.cancellation" padding="lg">
          <Stack gap="xs">
            <Text as="h2" size="md" weight="semibold" tone="muted">Cancelled</Text>
            <Text as="span" size="sm" tone="muted">
              {{ details.cancellation.cancelledOn }} · {{ details.cancellation.reason }}
            </Text>
          </Stack>
        </Surface>

        <Link href="/">← Find another stay</Link>
      </template>
    </Stack>
  </Container>
</template>
