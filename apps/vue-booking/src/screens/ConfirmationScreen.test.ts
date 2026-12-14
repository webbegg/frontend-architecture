import { screen, within } from "@testing-library/vue";
import { describe, expect, it } from "vitest";

import { toReservationId } from "@repo/reservations/domain";

import { makeReservation } from "../test/builders";
import {
  createReservationsFake,
  failingReservationsContext,
  renderWithProviders,
} from "../test/providers";
import ConfirmationScreen from "./ConfirmationScreen.vue";

describe("ConfirmationScreen", () => {
  it("shows the confirmed reservation's details", async () => {
    renderWithProviders(ConfirmationScreen, {
      props: { id: toReservationId("res-001") },
      reservations: createReservationsFake([makeReservation()]).context,
    });

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading reservation…",
    );
    expect(
      await screen.findByRole("heading", { name: "Your booking is confirmed" }),
    ).toBeVisible();
    expect(screen.getByText("BK-001")).toBeVisible();
    expect(screen.getByText("Confirmed")).toBeVisible();
    expect(screen.getByRole("heading", { name: "Lisboa Plaza" })).toBeVisible();
    expect(screen.getByText("Lisbon · Portugal")).toBeVisible();
    expect(screen.getByText("Deluxe Double · 1 king")).toBeVisible();
    expect(screen.getByText("Jul 1 – Jul 4 · 3 nights")).toBeVisible();
    expect(screen.getByText("Ana Ferreira")).toBeVisible();
    expect(screen.getByText("ana@example.com")).toBeVisible();
    expect(screen.getByText("+351 912 345 678")).toBeVisible();
    expect(screen.getByText("€140.00 / night")).toBeVisible();
    expect(screen.getByText("€420.00")).toBeVisible();
    expect(
      screen.getByRole("link", { name: "← Find another stay" }),
    ).toHaveAttribute("href", "/");
    expect(screen.queryByText("Cancelled")).not.toBeInTheDocument();
  });

  it("shows a cancelled reservation as cancelled, with its reason", async () => {
    renderWithProviders(ConfirmationScreen, {
      props: { id: toReservationId("res-001") },
      reservations: createReservationsFake([
        makeReservation({
          status: "cancelled",
          cancellation: {
            reason: "Change of plans",
            cancelledAt: "2030-06-20T09:00:00.000Z",
          },
        }),
      ]).context,
    });

    expect(
      await screen.findByRole("heading", { name: "Reservation" }),
    ).toBeVisible();
    expect(
      screen.queryByRole("heading", { name: "Your booking is confirmed" }),
    ).not.toBeInTheDocument();
    expect(screen.getAllByText("Cancelled").length).toBeGreaterThan(0);
    expect(screen.getByText("Jun 20 · Change of plans")).toBeVisible();
  });

  it("shows a not-found state for an unknown reservation", async () => {
    renderWithProviders(ConfirmationScreen, {
      props: { id: toReservationId("res-404") },
      reservations: failingReservationsContext({
        kind: "http",
        status: 404,
        body: null,
      }),
    });

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Reservation not found");
    expect(
      within(alert).getByRole("link", { name: "Go home" }),
    ).toHaveAttribute("href", "/");
    expect(screen.queryByText("Reference")).not.toBeInTheDocument();
  });

  it("shows a retryable error state for other failures", async () => {
    renderWithProviders(ConfirmationScreen, {
      props: { id: toReservationId("res-001") },
      reservations: failingReservationsContext({ kind: "timeout" }),
    });

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Something went wrong");
    expect(within(alert).getByRole("button", { name: "Retry" })).toBeVisible();
  });
});
