import { useQuery } from "@tanstack/react-query";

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
} from "@repo/ui-react";

import type { Hotel, HotelId } from "../../domain/hotel.js";
import type { RoomType } from "../../domain/room-type.js";
import type { SearchCriteria } from "../../domain/search-criteria.js";
import {
  apiErrorToDisplay,
  encodeSearchCriteria,
  formatTripContext,
  hotelToDetailsHeaderProps,
  roomTypeToCardProps,
} from "../shared/index.js";
import { useHotelCatalog } from "./HotelCatalogProvider.js";

export interface DetailsScreenProps {
  hotelId: HotelId;
  criteria: SearchCriteria | null;
}

export function DetailsScreen({ hotelId, criteria }: DetailsScreenProps) {
  const { queries } = useHotelCatalog();
  const query = useQuery(queries.detail(hotelId));

  const backHref = criteria
    ? `/search?${new URLSearchParams(encodeSearchCriteria(criteria)).toString()}`
    : "/";
  const backLabel = criteria ? "← Back to results" : "← Back to search";

  return (
    <Container size="content">
      <Stack gap="lg">
        <Link href={backHref}>{backLabel}</Link>

        {query.isPending ? (
          <LoadingState label="Loading hotel…" />
        ) : query.isError ? (
          <DetailsError
            error={query.error}
            onRetry={() => void query.refetch()}
          />
        ) : (
          <DetailsContent
            hotel={query.data.hotel}
            roomTypes={query.data.roomTypes}
            criteria={criteria}
          />
        )}
      </Stack>
    </Container>
  );
}

function DetailsError({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  const display = apiErrorToDisplay(error as ApiError);
  // A 404 is a real state with its own copy and a way home; everything else
  // is a transient failure that deserves a Retry.
  if (display.flavor === "not-found") {
    return (
      <ErrorState
        title={display.title}
        message={display.message}
        actionLabel="Go home"
        actionHref="/"
      />
    );
  }
  return (
    <ErrorState
      title={display.title}
      message={display.message}
      actionLabel="Retry"
      onAction={onRetry}
    />
  );
}

function DetailsContent({
  hotel,
  roomTypes,
  criteria,
}: {
  hotel: Hotel;
  roomTypes: RoomType[];
  criteria: SearchCriteria | null;
}) {
  const header = hotelToDetailsHeaderProps(hotel);

  return (
    <Stack gap="lg">
      <Stack gap="xs">
        <Inline gap="sm">
          <Text as="h1" size="xl">
            {header.name}
          </Text>
          <StarRating rating={header.starRating} />
        </Inline>
        <Text as="p" size="sm" tone="muted">
          {header.addressLine}
        </Text>
        {criteria ? (
          <Text as="p" size="sm" tone="muted">
            {formatTripContext(criteria)}
          </Text>
        ) : null}
      </Stack>

      <HotelGallery images={hotel.images} alt={header.name} />

      <Text as="p">{hotel.description}</Text>

      <Separator />

      <AmenityList items={header.amenities} variant="full" />

      <Separator />

      <Stack gap="md">
        <Text as="h2" size="lg" weight="semibold">
          Room types
        </Text>
        {roomTypes.map((roomType) => {
          const card = roomTypeToCardProps(roomType);
          return (
            <RoomCard
              key={roomType.id}
              name={card.name}
              description={card.description}
              sleepsLabel={card.sleepsLabel}
              bedConfig={card.bedConfig}
            />
          );
        })}
      </Stack>
    </Stack>
  );
}
