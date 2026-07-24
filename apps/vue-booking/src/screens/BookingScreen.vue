<script setup lang="ts">
import { computed } from "vue";

import { useMutation, useQuery } from "@tanstack/vue-query";
import { useForm } from "@tanstack/vue-form";

import { leadGuestDtoSchema } from "@repo/contracts/reservation/lead-guest";
import {
  Button,
  Container,
  ErrorState,
  Inline,
  Input,
  Link,
  LoadingState,
  Separator,
  Stack,
  Surface,
  Text,
} from "../ui";

import type { HotelId, SearchCriteria } from "@repo/hotel-catalog/domain";
import { encodeSearchCriteria } from "@repo/hotel-catalog/presentation";
import {
  stayNights,
  stayTotal,
  type BookingSnapshot,
} from "@repo/reservations/domain";
import type { ApiError } from "@repo/reservations/presentation";
import {
  apiErrorToDisplay,
  buildBookingSnapshot,
  formatMoney,
  formatNights,
  formatStayDates,
  reservationDetailPath,
} from "@repo/reservations/presentation";
import { useHotelCatalog } from "./context.js";
import { useReservations } from "./reservations-context.js";

const props = defineProps<{
  hotelId: HotelId;
  roomTypeId: string;
  // Guaranteed non-null by the route's beforeEnter guard (no dates → bounce to
  // search); booking needs the Trip Context to freeze the snapshot.
  criteria: SearchCriteria;
  // Router-agnostic navigation seam (cf. SearchScreen.onSubmitNavigate): the app
  // owns how a path becomes a route transition, so screens never import a router.
  onNavigate: (path: string) => void;
}>();

const { queries } = useHotelCatalog();
const { mutations, rateForRoom } = useReservations();

// The same catalog detail read the DetailsScreen used — the room's display copy
// is frozen into the snapshot here, never joined live later (ADR 0007).
const { data, error, isPending, refetch } = useQuery(
  computed(() => queries.detail(props.hotelId)),
);

const room = computed(
  () => data.value?.roomTypes.find((r) => r.id === props.roomTypeId) ?? null,
);

const rate = computed(() => rateForRoom(props.roomTypeId));

const backToHotelHref = computed(
  () =>
    `/hotels/${props.hotelId}?${new URLSearchParams(
      encodeSearchCriteria(props.criteria),
    ).toString()}`,
);

const detailErrorDisplay = computed(() =>
  error.value ? apiErrorToDisplay(error.value as unknown as ApiError) : null,
);

// Assemble the frozen snapshot from the resolved catalog copy + trip context +
// quoted rate; the lead guest is the only part the form supplies. Shared by the
// live order summary (any guest values) and the submit (validated values).
function assembleSnapshot(leadGuest: {
  fullName: string;
  email: string;
  phone: string;
}): BookingSnapshot | null {
  const hotel = data.value?.hotel;
  const selected = room.value;
  if (!hotel || !selected) return null;
  return buildBookingSnapshot({
    hotelId: props.hotelId,
    hotelName: hotel.name,
    hotelLocation: {
      city: hotel.location.city,
      country: hotel.location.country,
    },
    roomTypeId: props.roomTypeId,
    roomTypeName: selected.name,
    bedConfig: selected.bedConfig,
    tripContext: props.criteria,
    leadGuest,
    pricePerNight: rate.value,
  });
}

// The order summary reads a snapshot built from the frozen catalog copy — guest
// fields are irrelevant to it, so a blank lead guest is fine.
const summary = computed(() => {
  const snapshot = assembleSnapshot({ fullName: "", email: "", phone: "" });
  if (!snapshot) return null;
  return {
    hotelName: snapshot.hotelName,
    location: `${snapshot.hotelLocation.city} · ${snapshot.hotelLocation.country}`,
    roomTypeName: snapshot.roomTypeName,
    bedConfig: snapshot.bedConfig,
    stayDates: formatStayDates(snapshot.tripContext),
    nights: formatNights(stayNights(snapshot.tripContext)),
    pricePerNight: formatMoney(snapshot.pricePerNight),
    total: formatMoney(stayTotal(snapshot)),
  };
});

const createMutation = useMutation({
  ...mutations.create(),
  onSuccess: (reservation) => {
    // Server-minted id → the shared confirmation view, keyed by id (routes.ts).
    props.onNavigate(reservationDetailPath(reservation.id));
  },
});

const submitErrorDisplay = computed(() =>
  createMutation.error.value
    ? apiErrorToDisplay(createMutation.error.value as unknown as ApiError)
    : null,
);

const form = useForm({
  defaultValues: { fullName: "", email: "", phone: "" },
  validators: {
    // The shared contract schema wrapped in a function — mirrors SearchScreen.
    onSubmit: ({ value }) => {
      const result = leadGuestDtoSchema.safeParse(value);
      if (result.success) return undefined;
      const fields: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && !(key in fields)) {
          fields[key] = issue.message;
        }
      }
      return { fields };
    },
  },
  onSubmit: ({ value }) => {
    // Validators passed; re-parse to apply the schema's trim before freezing.
    const parsed = leadGuestDtoSchema.safeParse(value);
    if (!parsed.success) return;
    const snapshot = assembleSnapshot(parsed.data);
    if (!snapshot) return;
    createMutation.mutate(snapshot);
  },
});

// Standard-schema issues arrive as { message }; form-level errors as strings.
function firstError(errors: ReadonlyArray<unknown>): string | undefined {
  for (const error of errors) {
    if (typeof error === "string") return error;
    if (
      typeof error === "object" &&
      error !== null &&
      "message" in error &&
      typeof error.message === "string"
    ) {
      return error.message;
    }
  }
  return undefined;
}
</script>

<template>
  <Container size="content">
    <Stack gap="lg">
      <Link :href="backToHotelHref">← Back to hotel</Link>

      <LoadingState v-if="isPending" label="Loading room…" />
      <ErrorState
        v-else-if="detailErrorDisplay"
        :title="detailErrorDisplay.title"
        :message="detailErrorDisplay.message"
        action-label="Retry"
        @action="refetch()"
      />
      <ErrorState
        v-else-if="!room"
        title="Room not found"
        message="That room type is no longer offered by this hotel."
        action-label="Back to hotel"
        :action-href="backToHotelHref"
      />
      <template v-else-if="summary">
        <Text as="h1" size="xl">Complete your booking</Text>

        <Surface padding="lg">
          <Stack gap="sm">
            <Text as="h2" size="lg" weight="semibold">{{ summary.hotelName }}</Text>
            <Text as="span" size="sm" tone="muted">{{ summary.location }}</Text>
            <Separator />
            <Inline gap="sm" class="justify-between">
              <Text as="span" weight="medium">{{ summary.roomTypeName }}</Text>
              <Text as="span" size="sm" tone="muted">{{ summary.bedConfig }}</Text>
            </Inline>
            <Inline gap="sm" class="justify-between">
              <Text as="span" size="sm" tone="muted">Dates</Text>
              <Text as="span" size="sm">{{ summary.stayDates }} · {{ summary.nights }}</Text>
            </Inline>
            <Inline gap="sm" class="justify-between">
              <Text as="span" size="sm" tone="muted">{{ summary.pricePerNight }} / night</Text>
              <Text as="span" weight="semibold">{{ summary.total }}</Text>
            </Inline>
          </Stack>
        </Surface>

        <Surface padding="lg">
          <form @submit.prevent="form.handleSubmit()">
            <Stack gap="md">
              <Text as="h2" size="lg" weight="semibold">Lead guest</Text>

              <form.Field name="fullName">
                <template #default="{ field }">
                  <Stack gap="xs">
                    <Text as="label" size="sm" weight="medium" for="full-name">
                      Full name
                    </Text>
                    <Input
                      id="full-name"
                      placeholder="Ana Ferreira"
                      :model-value="field.state.value"
                      :invalid="field.state.meta.errors.length > 0"
                      @update:model-value="field.handleChange"
                    />
                    <Text
                      v-if="firstError(field.state.meta.errors)"
                      as="span"
                      size="sm"
                      tone="danger"
                    >
                      {{ firstError(field.state.meta.errors) }}
                    </Text>
                  </Stack>
                </template>
              </form.Field>

              <form.Field name="email">
                <template #default="{ field }">
                  <Stack gap="xs">
                    <Text as="label" size="sm" weight="medium" for="email">
                      Email
                    </Text>
                    <Input
                      id="email"
                      placeholder="ana@example.com"
                      :model-value="field.state.value"
                      :invalid="field.state.meta.errors.length > 0"
                      @update:model-value="field.handleChange"
                    />
                    <Text
                      v-if="firstError(field.state.meta.errors)"
                      as="span"
                      size="sm"
                      tone="danger"
                    >
                      {{ firstError(field.state.meta.errors) }}
                    </Text>
                  </Stack>
                </template>
              </form.Field>

              <form.Field name="phone">
                <template #default="{ field }">
                  <Stack gap="xs">
                    <Text as="label" size="sm" weight="medium" for="phone">
                      Phone
                    </Text>
                    <Input
                      id="phone"
                      placeholder="+351 912 345 678"
                      :model-value="field.state.value"
                      :invalid="field.state.meta.errors.length > 0"
                      @update:model-value="field.handleChange"
                    />
                    <Text
                      v-if="firstError(field.state.meta.errors)"
                      as="span"
                      size="sm"
                      tone="danger"
                    >
                      {{ firstError(field.state.meta.errors) }}
                    </Text>
                  </Stack>
                </template>
              </form.Field>

              <Text v-if="submitErrorDisplay" as="span" size="sm" tone="danger">
                {{ submitErrorDisplay.message }}
              </Text>

              <Button
                type="submit"
                tone="primary"
                :disabled="createMutation.isPending.value"
              >
                {{
                  createMutation.isPending.value
                    ? "Confirming…"
                    : `Confirm booking · ${summary.total}`
                }}
              </Button>
            </Stack>
          </form>
        </Surface>
      </template>
    </Stack>
  </Container>
</template>
