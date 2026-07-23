import { z } from "zod";

// The ONE shared Search Criteria schema: form validation, URL codec, route
// validation, and the mock's echo all parse through this.
export const searchCriteriaSchema = z
  .object({
    destination: z.string().trim().min(2),
    checkIn: z.iso.date(),
    checkOut: z.iso.date(),
    adults: z.coerce.number().int().min(1),
    children: z.coerce.number().int().min(0),
    rooms: z.coerce.number().int().min(1),
  })
  .refine((c) => c.checkOut > c.checkIn, {
    message: "Check-out must be after check-in",
    path: ["checkOut"],
  });
export type SearchCriteria = z.infer<typeof searchCriteriaSchema>;
