import type { Context } from "hono";

import type { ApiErrorBody } from "@repo/contracts/shared/api-error";
import {
  hotelDetailDtoSchema,
  type HotelDetailDto,
} from "@repo/contracts/hotel/hotel-detail";
import {
  hotelSummaryDtoSchema,
  type HotelSummaryDto,
} from "@repo/contracts/hotel/hotel-summary";
import type { Hotel, HotelDetails } from "@repo/hotel-catalog/domain";

// ─── error envelope ─────────────────────────────────────────────────────────
// Every non-2xx body is an ApiErrorBody. The taxonomy is closed at
// `not_found | internal`, so a malformed request reports as `internal`/500,
// at parity with the mock; a truthful 4xx would be a contract change.

export const notFound = (message: string): ApiErrorBody => ({
  code: "not_found",
  message,
});

export const internal = (message: string): ApiErrorBody => ({
  code: "internal",
  message,
});

// A request the server cannot process: bad JSON, or a body or query that
// breaks the contract. Its message is safe to send back.
export class MalformedRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MalformedRequestError";
  }
}

// Any contract schema. Typed structurally so this app never imports zod: the
// contracts stay the single wire truth (ADR 0004, ADR 0010).
interface ContractSchema {
  safeParse(input: unknown): { success: boolean; data?: unknown };
}
type Parsed<S extends ContractSchema> = Extract<
  ReturnType<S["safeParse"]>,
  { success: true }
>["data"];

export function parseWith<S extends ContractSchema>(
  schema: S,
  input: unknown,
  what: string,
): Parsed<S> {
  const result = schema.safeParse(input);
  if (!result.success) throw new MalformedRequestError(`Malformed ${what}`);
  return result.data as Parsed<S>;
}

// Malformed JSON funnels into the same thrown-error path as a schema failure.
export async function readJsonBody<S extends ContractSchema>(
  c: Context,
  schema: S,
  what: string,
): Promise<Parsed<S>> {
  let raw: unknown;
  try {
    raw = await c.req.json();
  } catch {
    throw new MalformedRequestError(`Malformed ${what}: body is not JSON`);
  }
  return parseWith(schema, raw, what);
}

// ─── hotel domain → wire ────────────────────────────────────────────────────
// Through schema.parse: it re-brands the domain ids as the wire's branded ids
// and guarantees the server never emits a contract-invalid body.

export function toHotelSummaryDto(hotel: Hotel): HotelSummaryDto {
  return hotelSummaryDtoSchema.parse({
    id: hotel.id,
    name: hotel.name,
    city: hotel.location.city,
    country: hotel.location.country,
    starRating: hotel.starRating,
    mainImage: hotel.images[0],
    amenities: hotel.amenities,
  });
}

export function toHotelDetailDto({
  hotel,
  roomTypes,
}: HotelDetails): HotelDetailDto {
  return hotelDetailDtoSchema.parse({
    id: hotel.id,
    name: hotel.name,
    location: hotel.location,
    description: hotel.description,
    starRating: hotel.starRating,
    amenities: hotel.amenities,
    images: hotel.images,
    roomTypes: roomTypes.map((room) => ({
      id: room.id,
      hotelId: room.hotelId,
      name: room.name,
      description: room.description,
      maxOccupancy: room.maxOccupancy,
      bedConfig: room.bedConfig,
    })),
  });
}
