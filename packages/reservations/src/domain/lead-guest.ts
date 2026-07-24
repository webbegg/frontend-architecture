import type { Brand } from "@repo/shared-kernel";

// Branded so a bare string can't stand in for a guest email. Format validation
// (the actual shape check) lives in @repo/contracts on the write path; the
// domain holds an already-valid value, exactly as it treats ids.
export type EmailAddress = Brand<string, "EmailAddress">;

export function toEmailAddress(value: string): EmailAddress {
  return value as EmailAddress;
}

// Who the reservation is for. A single display name (never split first/last —
// nothing in this slice needs the parts) and a display-only free-text phone
// (cf. bedConfig). Frozen into the booking snapshot at creation.
export interface LeadGuest {
  fullName: string;
  email: EmailAddress;
  phone: string;
}
