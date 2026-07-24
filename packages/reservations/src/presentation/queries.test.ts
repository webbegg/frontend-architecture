import { describe, expect, it } from "vitest";

import { createReservationsApi } from "@repo/api-client";

import {
  createGetReservation,
  createListReservations,
} from "../application/index.js";
import { toReservationId } from "../domain/reservation.js";
import { createHttpReservationRepository } from "../infrastructure/index.js";
import { createReservationQueries, reservationKeys } from "./queries.js";

const repository = createHttpReservationRepository(
  createReservationsApi({ baseUrl: "http://api.test/api" }),
);
const queries = createReservationQueries({
  createReservation: () => Promise.reject(new Error("unused")),
  cancelReservation: () => Promise.reject(new Error("unused")),
  listReservations: createListReservations(repository),
  getReservation: createGetReservation(repository),
});

describe("reservationKeys", () => {
  it("nests list and detail keys under the root", () => {
    expect(reservationKeys.all).toEqual(["reservations"]);
    expect(reservationKeys.list()).toEqual(["reservations", "list"]);
    expect(reservationKeys.details()).toEqual(["reservations", "detail"]);
    expect(reservationKeys.detail(toReservationId("res-lis-001"))).toEqual([
      "reservations",
      "detail",
      "res-lis-001",
    ]);
  });
});

describe("createReservationQueries", () => {
  it("list options carry the list key and fetch through the use-case", async () => {
    const options = queries.list();

    expect(options.queryKey).toEqual(reservationKeys.list());
    expect(options.staleTime).toBe(15_000);
    expect(await options.queryFn()).toHaveLength(3);
  });

  it("detail options key by id and load one reservation", async () => {
    const options = queries.detail(toReservationId("res-lis-001"));

    expect(options.queryKey).toEqual(["reservations", "detail", "res-lis-001"]);
    expect(options.staleTime).toBe(30_000);
    expect((await options.queryFn()).reference).toBe("BK-LIS-001");
  });

  it("normalizes failures so every query error IS an ApiError (§10)", async () => {
    const options = queries.detail(toReservationId("res-nope"));

    const error: unknown = await options.queryFn().then(
      () => {
        throw new Error("expected queryFn to reject");
      },
      (raw: unknown) => raw,
    );

    expect(error).toEqual({
      kind: "http",
      status: 404,
      body: { code: "not_found", message: 'No reservation with id "res-nope"' },
    });
  });
});
