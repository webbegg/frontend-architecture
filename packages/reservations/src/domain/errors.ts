// Typed domain error for illegal state-machine transitions. The write path
// (contracts + application) validates inputs before calling into the domain,
// so a throw here signals a genuine invariant violation, not routine control
// flow — callers that want to branch use `canCancel` instead of catching.
export class ReservationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReservationError";
  }
}
