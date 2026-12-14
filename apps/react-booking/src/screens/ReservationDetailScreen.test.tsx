import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { toReservationId, type Reservation } from "@repo/reservations/domain";

import {
  createFakeReservations,
  notFoundError,
  serverError,
} from "../test/fakes";
import { renderWithProviders } from "../test/render";
import {
  buildCancelledReservation,
  buildConfirmedReservation,
} from "../test/reservations";
import { ReservationDetailScreen } from "./ReservationDetailScreen";

const confirmed = buildConfirmedReservation();
const cancelled = buildCancelledReservation();

async function renderDetail(
  reservation: Reservation,
  options: Parameters<typeof createFakeReservations>[0] = {},
) {
  const fakes = createFakeReservations({
    detail: async () => reservation,
    ...options,
  });
  const rendered = await renderWithProviders(
    <ReservationDetailScreen id={reservation.id} />,
    { fakes, path: `/reservations/${reservation.id}` },
  );
  return rendered;
}

describe("ReservationDetailScreen", () => {
  it("shows a loading state, then asks for the reservation by id", async () => {
    const fakes = createFakeReservations({
      detail: () => new Promise(() => {}),
    });
    await renderWithProviders(
      <ReservationDetailScreen id={toReservationId("res-lis-001")} />,
      { fakes },
    );

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Loading reservation…",
    );
    expect(fakes.detailFn).toHaveBeenCalledWith("res-lis-001");
  });

  it("renders the frozen booking snapshot", async () => {
    await renderDetail(confirmed);

    expect(await screen.findByText("BK-LIS-001")).toBeInTheDocument();
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Belém Riverside" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Lisbon · Portugal")).toBeInTheDocument();
    expect(screen.getByText("River Suite · 1 king + 1 sofa bed")).toBeVisible();
    expect(screen.getByText("Aug 10 – Aug 14 · 4 nights")).toBeVisible();
  });

  it("renders the lead guest and the derived charges", async () => {
    await renderDetail(confirmed);

    expect(
      await screen.findByRole("heading", { name: "Lead guest" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Ana Ferreira")).toBeInTheDocument();
    expect(screen.getByText("ana.ferreira@example.com")).toBeInTheDocument();
    expect(screen.getByText("+351 912 345 678")).toBeInTheDocument();

    expect(screen.getByText("€240.00 / night")).toBeInTheDocument();
    // 4 nights × €240.00, derived from the frozen rate
    expect(screen.getByText("€960.00")).toBeInTheDocument();
  });

  it("links back to the reservations list", async () => {
    await renderDetail(confirmed);

    expect(
      await screen.findByRole("link", { name: "← Reservations" }),
    ).toHaveAttribute("href", "/reservations");
  });

  describe("cancelling a confirmed reservation", () => {
    it("keeps the cancel button disabled until a reason is typed", async () => {
      const { user } = await renderDetail(confirmed);

      const button = await screen.findByRole("button", {
        name: "Cancel reservation",
      });
      expect(button).toBeDisabled();

      const reason = screen.getByRole("textbox", {
        name: "Cancellation reason",
      });
      await user.type(reason, "   ");
      expect(button).toBeDisabled();

      await user.type(reason, "Guest asked");
      expect(button).toBeEnabled();

      await user.clear(reason);
      expect(button).toBeDisabled();
    });

    it("submits the id and the trimmed reason to the cancel mutation", async () => {
      const { user, fakes } = await renderDetail(confirmed, {
        cancel: async () => cancelled,
      });

      await user.type(
        await screen.findByRole("textbox", { name: "Cancellation reason" }),
        "  Guest asked to cancel ",
      );
      await user.click(
        screen.getByRole("button", { name: "Cancel reservation" }),
      );

      await waitFor(() => expect(fakes.cancelFn).toHaveBeenCalledOnce());
      expect(fakes.cancelFn.mock.calls[0]?.[0]).toEqual({
        id: "res-lis-001",
        reason: "Guest asked to cancel",
      });
    });

    it("replaces the panel with the cancellation once the detail refetches", async () => {
      let current: Reservation = confirmed;
      const { user } = await renderDetail(confirmed, {
        detail: async () => current,
        cancel: async () => {
          current = buildCancelledReservation({
            id: "res-lis-001",
            reference: "BK-LIS-001",
            reason: "Guest asked",
            cancelledAt: "2026-07-05T10:00:00.000Z",
          });
          return current;
        },
      });

      await user.type(
        await screen.findByRole("textbox", { name: "Cancellation reason" }),
        "Guest asked",
      );
      await user.click(
        screen.getByRole("button", { name: "Cancel reservation" }),
      );

      expect(
        await screen.findByRole("heading", { name: "Cancelled" }),
      ).toBeInTheDocument();
      expect(screen.getByText("Guest asked")).toBeInTheDocument();
      expect(screen.getByText("Jul 5")).toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: /cancel reservation/i }),
      ).not.toBeInTheDocument();
    });

    it("disables the button and says so while the cancel is in flight", async () => {
      const { user } = await renderDetail(confirmed, {
        cancel: () => new Promise(() => {}),
      });

      await user.type(
        await screen.findByRole("textbox", { name: "Cancellation reason" }),
        "Guest asked",
      );
      await user.click(
        screen.getByRole("button", { name: "Cancel reservation" }),
      );

      expect(
        await screen.findByRole("button", { name: "Cancelling…" }),
      ).toBeDisabled();
    });

    it("surfaces a failed cancel inline and marks the field invalid", async () => {
      const { user } = await renderDetail(confirmed, {
        cancel: async () => {
          throw serverError;
        },
      });

      const reason = await screen.findByRole("textbox", {
        name: "Cancellation reason",
      });
      await user.type(reason, "Guest asked");
      await user.click(
        screen.getByRole("button", { name: "Cancel reservation" }),
      );

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "We couldn't load this right now.",
      );
      expect(reason).toHaveAttribute("aria-invalid", "true");
      // the reservation is still shown and still cancellable
      expect(screen.getByText("BK-LIS-001")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Cancel reservation" }),
      ).toBeEnabled();
    });
  });

  describe("a cancelled reservation", () => {
    it("shows its recorded cancellation and no cancel panel", async () => {
      await renderDetail(cancelled);

      expect(await screen.findByText("BK-OPO-003")).toBeInTheDocument();
      expect(screen.getAllByText("Cancelled").length).toBeGreaterThan(0);
      expect(
        screen.getByRole("heading", { name: "Cancelled" }),
      ).toBeInTheDocument();
      expect(
        screen.getByText("Guest changed travel dates"),
      ).toBeInTheDocument();
      expect(screen.getByText("Jul 2")).toBeInTheDocument();

      expect(
        screen.queryByRole("button", { name: /cancel/i }),
      ).not.toBeInTheDocument();
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
      expect(
        screen.queryByRole("heading", { name: "Cancel reservation" }),
      ).not.toBeInTheDocument();
    });
  });

  describe("failures", () => {
    it("shows a not-found state linking back to the list on a 404", async () => {
      await renderDetail(confirmed, {
        detail: async () => {
          throw notFoundError;
        },
      });

      const alert = await screen.findByRole("alert");
      expect(alert).toHaveTextContent("Reservation not found");
      expect(
        screen.getByRole("link", { name: "Back to reservations" }),
      ).toHaveAttribute("href", "/reservations");
      expect(
        screen.queryByRole("button", { name: "Retry" }),
      ).not.toBeInTheDocument();
      expect(screen.queryByText("BK-LIS-001")).not.toBeInTheDocument();
    });

    it("shows a generic error with a retry that refetches the detail", async () => {
      let fail = true;
      const { user, fakes } = await renderDetail(confirmed, {
        detail: async () => {
          if (fail) throw serverError;
          return confirmed;
        },
      });

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Something went wrong",
      );
      expect(
        screen.queryByRole("link", { name: "Back to reservations" }),
      ).not.toBeInTheDocument();

      fail = false;
      await user.click(screen.getByRole("button", { name: "Retry" }));

      expect(await screen.findByText("BK-LIS-001")).toBeInTheDocument();
      expect(fakes.detailFn).toHaveBeenCalledTimes(2);
    });
  });
});
