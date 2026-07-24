import { useQuery } from "@tanstack/react-query";

import type { ApiError } from "@repo/hotel-catalog/presentation";
import {
  Container,
  EmptyState,
  ErrorState,
  HotelCard,
  Link,
  LoadingState,
  Stack,
  Text,
} from "../ui";

import type { SearchCriteria } from "@repo/hotel-catalog/domain";
import {
  apiErrorToDisplay,
  encodeSearchCriteria,
  formatTripContext,
  hotelToCardProps,
} from "@repo/hotel-catalog/presentation";
import { useHotelCatalog } from "./HotelCatalogProvider.js";

export interface ResultsScreenProps {
  criteria: SearchCriteria;
}

export function ResultsScreen({ criteria }: ResultsScreenProps) {
  const { queries } = useHotelCatalog();
  const query = useQuery(queries.search(criteria));

  const editSearchHref = `/?${new URLSearchParams(
    encodeSearchCriteria(criteria),
  ).toString()}`;

  return (
    <Container size="content">
      <Stack gap="lg">
        <Stack gap="xs">
          <Text as="h1" size="xl">
            {criteria.destination}
          </Text>
          <Text as="p" size="sm" tone="muted">
            {formatTripContext(criteria)}
          </Text>
          <Link href={editSearchHref}>Edit search</Link>
        </Stack>

        {query.isPending ? (
          <LoadingState label="Searching hotels…" />
        ) : query.isError ? (
          <ResultsError
            error={query.error}
            onRetry={() => void query.refetch()}
          />
        ) : query.data.length === 0 ? (
          <EmptyState
            title="No hotels found"
            message="We couldn't find any hotels for that destination. Try another one."
          />
        ) : (
          <Stack gap="md">
            {query.data.map((hotel) => {
              const card = hotelToCardProps(hotel, criteria);
              return (
                <HotelCard
                  key={hotel.id}
                  name={card.name}
                  locationLabel={card.locationLabel}
                  starRating={card.starRating}
                  imageSrc={card.imageSrc}
                  imageAlt={card.imageAlt}
                  amenities={card.amenities}
                  href={card.detailsHref}
                />
              );
            })}
          </Stack>
        )}
      </Stack>
    </Container>
  );
}

function ResultsError({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  const display = apiErrorToDisplay(error as ApiError);
  return (
    <ErrorState
      title={display.title}
      message={display.message}
      actionLabel="Retry"
      onAction={onRetry}
    />
  );
}
