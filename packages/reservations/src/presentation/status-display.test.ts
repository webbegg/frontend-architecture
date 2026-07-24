import { describe, expect, it } from "vitest";

import { RESERVATION_STATUSES } from "../domain/reservation.js";
import { reservationStatusDisplay } from "./status-display.js";

describe("reservationStatusDisplay", () => {
  it("gives each status a label and a tone", () => {
    expect(reservationStatusDisplay.confirmed).toEqual({
      label: "Confirmed",
      tone: "positive",
    });
    expect(reservationStatusDisplay.cancelled).toEqual({
      label: "Cancelled",
      tone: "muted",
    });
  });

  it("covers every domain status", () => {
    for (const status of RESERVATION_STATUSES) {
      expect(reservationStatusDisplay[status]).toBeDefined();
    }
  });
});
