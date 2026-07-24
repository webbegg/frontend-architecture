import { describe, expect, it } from "vitest";

import { toReservationId } from "../domain/reservation.js";
import { reservationDetailPath, reservationRoutes } from "./routes.js";

describe("reservationRoutes", () => {
  it("exposes the admin index and the id-keyed detail route", () => {
    expect(reservationRoutes.list).toBe("/reservations");
    expect(reservationRoutes.detail).toBe("/reservations/:id");
  });
});

describe("reservationDetailPath", () => {
  it("builds an encoded detail path for an id", () => {
    expect(reservationDetailPath(toReservationId("res-lis-001"))).toBe(
      "/reservations/res-lis-001",
    );
    expect(reservationDetailPath(toReservationId("a/b"))).toBe(
      "/reservations/a%2Fb",
    );
  });
});
