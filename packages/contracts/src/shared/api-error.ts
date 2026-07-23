import { z } from "zod";

// The error envelope: every non-2xx body has this shape.
export const apiErrorBodySchema = z.object({
  code: z.enum(["not_found", "internal"]), // closed for the slice; widening is a contract change
  message: z.string(),
});
export type ApiErrorBody = z.infer<typeof apiErrorBodySchema>;
