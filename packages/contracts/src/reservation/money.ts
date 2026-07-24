import { z } from "zod";

// Wire Money — integer minor units (cents) + a closed currency union, EUR only.
// Deliberately parallel to the reservations domain's Money; contracts and the
// domain never import each other (§5), so the union is restated here rather
// than shared. A non-negative amount: a frozen nightly rate is never negative.
export const moneyDtoSchema = z.object({
  amountMinorUnits: z.number().int().nonnegative(),
  currency: z.enum(["EUR"]),
});
export type MoneyDto = z.infer<typeof moneyDtoSchema>;
