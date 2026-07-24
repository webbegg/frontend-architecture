import { useForm } from "@tanstack/react-form";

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
} from "../ui";

import type { SearchCriteria } from "@repo/hotel-catalog/domain";
import { encodeSearchCriteria } from "@repo/hotel-catalog/presentation";

export interface SearchScreenProps {
  initialCriteria?: SearchCriteria | null;
  onSubmitNavigate: (queryString: string) => void;
}

function errorMessage(error: unknown): string {
  if (typeof error === "string") return error;
  if (
    error !== null &&
    typeof error === "object" &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }
  return "Invalid value";
}

function FieldErrors({ errors }: { errors: ReadonlyArray<unknown> }) {
  if (errors.length === 0) return null;
  return (
    <>
      {errors.map((error, index) => (
        <Text key={index} as="span" size="sm" tone="danger">
          {errorMessage(error)}
        </Text>
      ))}
    </>
  );
}

// Pure form screen: validates against the ONE shared schema and hands the
// encoded query string to the app's router. Nothing fetches here.
export function SearchScreen({
  initialCriteria = null,
  onSubmitNavigate,
}: SearchScreenProps) {
  const form = useForm({
    defaultValues: {
      destination: initialCriteria?.destination ?? "",
      checkIn: initialCriteria?.checkIn ?? "",
      checkOut: initialCriteria?.checkOut ?? "",
      adults: initialCriteria?.adults ?? 2,
      children: initialCriteria?.children ?? 0,
      rooms: initialCriteria?.rooms ?? 1,
    },
    validators: {
      // The schema's coerced number fields type their input as `unknown`,
      // which the form's typed standard-schema slot rejects — so the ONE
      // shared schema runs inside a function validator instead.
      onSubmit: ({ value }) => {
        const result = searchCriteriaSchema.safeParse(value);
        if (result.success) return undefined;
        const fields: Record<string, string[]> = {};
        for (const issue of result.error.issues) {
          const key = issue.path.map(String).join(".");
          if (key === "") continue;
          (fields[key] ??= []).push(issue.message);
        }
        return { fields };
      },
    },
    onSubmit: ({ value }) => {
      const criteria = searchCriteriaSchema.parse(value);
      onSubmitNavigate(
        new URLSearchParams(encodeSearchCriteria(criteria)).toString(),
      );
    },
  });

  return (
    <Container size="narrow">
      <Surface padding="lg">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            void form.handleSubmit();
          }}
        >
          <Stack gap="md">
            <Text as="h1" size="xl">
              Find your stay
            </Text>

            <form.Field name="destination">
              {(field) => (
                <Stack gap="xs">
                  <Text
                    as="label"
                    size="sm"
                    weight="medium"
                    htmlFor="destination"
                  >
                    Destination
                  </Text>
                  <Input
                    id="destination"
                    value={field.state.value}
                    placeholder="Where are you going?"
                    invalid={field.state.meta.errors.length > 0}
                    onChange={field.handleChange}
                  />
                  <FieldErrors errors={field.state.meta.errors} />
                </Stack>
              )}
            </form.Field>

            <Inline gap="md" className="items-start">
              <form.Field name="checkIn">
                {(field) => (
                  <Stack gap="xs" className="flex-1">
                    <Text
                      as="label"
                      size="sm"
                      weight="medium"
                      htmlFor="check-in"
                    >
                      Check-in
                    </Text>
                    <DateInput
                      id="check-in"
                      value={field.state.value}
                      invalid={field.state.meta.errors.length > 0}
                      onChange={field.handleChange}
                    />
                    <FieldErrors errors={field.state.meta.errors} />
                  </Stack>
                )}
              </form.Field>
              <form.Field name="checkOut">
                {(field) => (
                  <Stack gap="xs" className="flex-1">
                    <Text
                      as="label"
                      size="sm"
                      weight="medium"
                      htmlFor="check-out"
                    >
                      Check-out
                    </Text>
                    <DateInput
                      id="check-out"
                      value={field.state.value}
                      invalid={field.state.meta.errors.length > 0}
                      onChange={field.handleChange}
                    />
                    <FieldErrors errors={field.state.meta.errors} />
                  </Stack>
                )}
              </form.Field>
            </Inline>

            <form.Subscribe
              selector={(state) =>
                [
                  state.values.adults,
                  state.values.children,
                  state.values.rooms,
                ] as const
              }
            >
              {([adults, children, rooms]) => (
                <GuestSelector
                  value={{ adults, children, rooms }}
                  onChange={(next) => {
                    form.setFieldValue("adults", next.adults);
                    form.setFieldValue("children", next.children);
                    form.setFieldValue("rooms", next.rooms);
                  }}
                />
              )}
            </form.Subscribe>

            <Button type="submit" tone="primary">
              Search
            </Button>
          </Stack>
        </form>
      </Surface>
    </Container>
  );
}
