import { z } from "zod";

export const amenitySchema = z.enum([
  "wifi",
  "pool",
  "spa",
  "parking",
  "gym",
  "restaurant",
]);
export type AmenityDto = z.infer<typeof amenitySchema>;
