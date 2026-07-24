<script setup lang="ts">
import { useForm } from "@tanstack/vue-form";

import { searchCriteriaSchema } from "@repo/contracts/hotel/search-criteria";
import {
  Button,
  Container,
  DateInput,
  GuestSelector,
  Inline,
  Input,
  Stack,
  Surface,
  Text,
  type GuestCount,
} from "../ui";

import type { SearchCriteria } from "@repo/hotel-catalog/domain";
import { encodeSearchCriteria } from "@repo/hotel-catalog/presentation";

const props = defineProps<{
  initialCriteria?: SearchCriteria | null;
  // Router-agnostic navigation seam: the app owns how the query string
  // becomes a route transition.
  onSubmitNavigate: (queryString: string) => void;
}>();

const form = useForm({
  defaultValues: {
    destination: props.initialCriteria?.destination ?? "",
    checkIn: props.initialCriteria?.checkIn ?? "",
    checkOut: props.initialCriteria?.checkOut ?? "",
    adults: props.initialCriteria?.adults ?? 2,
    children: props.initialCriteria?.children ?? 0,
    rooms: props.initialCriteria?.rooms ?? 1,
  },
  validators: {
    // The ONE shared schema, wrapped in a function: z.coerce fields type
    // their standard-schema input as `unknown`, which TanStack Form's
    // schema-validator typing rejects for typed form values.
    onSubmit: ({ value }) => {
      const result = searchCriteriaSchema.safeParse(value);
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
    // Validators already passed; parse again to apply the schema's
    // trim/coerce transforms before encoding.
    const parsed = searchCriteriaSchema.safeParse(value);
    if (!parsed.success) return;
    props.onSubmitNavigate(
      new URLSearchParams(encodeSearchCriteria(parsed.data)).toString(),
    );
  },
});

const guests = form.useStore((state) => ({
  adults: state.values.adults,
  children: state.values.children,
  rooms: state.values.rooms,
}));

function setGuests(value: GuestCount): void {
  form.setFieldValue("adults", value.adults);
  form.setFieldValue("children", value.children);
  form.setFieldValue("rooms", value.rooms);
}

// Standard-schema issues arrive as { message } objects; plain strings appear
// for form-level errors. Normalize to the first displayable message.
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
  <Container size="narrow">
    <Surface padding="lg">
      <form @submit.prevent="form.handleSubmit()">
        <Stack gap="md">
          <Text as="h1" size="xl">Find your stay</Text>

          <form.Field name="destination">
            <template #default="{ field }">
              <Stack gap="xs">
                <Text as="label" size="sm" weight="medium" for="destination">
                  Destination
                </Text>
                <Input
                  id="destination"
                  placeholder="Where are you going?"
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

          <Inline gap="sm">
            <form.Field name="checkIn">
              <template #default="{ field }">
                <Stack gap="xs" class="min-w-0 flex-1">
                  <Text as="label" size="sm" weight="medium" for="check-in">
                    Check-in
                  </Text>
                  <DateInput
                    id="check-in"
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
            <form.Field name="checkOut">
              <template #default="{ field }">
                <Stack gap="xs" class="min-w-0 flex-1">
                  <Text as="label" size="sm" weight="medium" for="check-out">
                    Check-out
                  </Text>
                  <DateInput
                    id="check-out"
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
          </Inline>

          <Stack gap="xs">
            <Text as="span" size="sm" weight="medium">Guests</Text>
            <GuestSelector
              :model-value="guests"
              @update:model-value="setGuests"
            />
          </Stack>

          <Button type="submit" tone="primary">Search</Button>
        </Stack>
      </form>
    </Surface>
  </Container>
</template>
