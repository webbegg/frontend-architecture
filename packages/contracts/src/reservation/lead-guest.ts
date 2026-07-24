import { z } from "zod";

// The write-path validation the reservations domain defers to the contract
// boundary (see the domain's lead-guest note): the email's shape is checked
// HERE, so the domain holds an already-valid EmailAddress and never re-parses.
// A single display name (never split first/last) and a display-only free-text
// phone, mirroring the domain's LeadGuest.
export const leadGuestDtoSchema = z.object({
  fullName: z.string().trim().min(1),
  email: z.email(),
  phone: z.string().trim().min(1),
});
export type LeadGuestDto = z.infer<typeof leadGuestDtoSchema>;
