import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createFakeReservations, serverError } from "../test/fakes";
import { renderWithProviders } from "../test/render";
import { buildSeededReservations } from "../test/reservations";
import { ReservationsListScreen } from "./ReservationsListScreen";

describe("ReservationsListScreen", () => {
  it("shows a loading state while the list is in flight", async () => {
    const fakes = createFakeReservations({ list: () => new Promise(() => {}) });
    await renderWithProviders(<ReservationsListScreen />, { fakes });

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Loading reservations…",
    );
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("renders one row per reservation under the column headers", async () => {
    const fakes = createFakeReservations({
      list: async () => buildSeededReservations(),
    });
    await renderWithProviders(<ReservationsListScreen />, { fakes });

    expect(
      await screen.findByRole("heading", { name: "Reservations" }),
    ).toBeInTheDocument();
    const table = await screen.findByRole("table");
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((header) => header.textContent),
    ).toEqual(["Reference", "Guest", "Hotel", "Stay", "Status", "Total"]);
    // header row + 3 reservations
    expect(within(table).getAllByRole("row")).toHaveLength(4);
    expect(screen.getByText("3 total")).toBeInTheDocument();
  });

  it("shows reference link, guest, hotel, stay, status and total per row", async () => {
    const fakes = createFakeReservations({
      list: async () => buildSeededReservations(),
    });
    await renderWithProviders(<ReservationsListScreen />, { fakes });

    const confirmed = (
      await screen.findByRole("link", { name: "BK-LIS-001" })
    ).closest("tr");
    expect(confirmed).not.toBeNull();
    const row = within(confirmed!);
    expect(row.getByText("Ana Ferreira")).toBeInTheDocument();
    expect(row.getByText("Belém Riverside")).toBeInTheDocument();
    expect(row.getByText("Lisbon · Portugal")).toBeInTheDocument();
    expect(row.getByText("Aug 10 – Aug 14")).toBeInTheDocument();
    expect(row.getByText("Confirmed")).toBeInTheDocument();
    expect(row.getByText("€960.00")).toBeInTheDocument();

    const cancelled = screen
      .getByRole("link", { name: "BK-OPO-003" })
      .closest("tr");
    const cancelledRow = within(cancelled!);
    expect(cancelledRow.getByText("Sofia Nunes")).toBeInTheDocument();
    expect(cancelledRow.getByText("Cancelled")).toBeInTheDocument();
    expect(cancelledRow.getByText("€320.00")).toBeInTheDocument();
  });

  it("links each reference to its reservation drill-down by id", async () => {
    const fakes = createFakeReservations({
      list: async () => buildSeededReservations(),
    });
    await renderWithProviders(<ReservationsListScreen />, { fakes });

    expect(
      await screen.findByRole("link", { name: "BK-LIS-001" }),
    ).toHaveAttribute("href", "/reservations/res-lis-001");
    expect(screen.getByRole("link", { name: "BK-BCN-002" })).toHaveAttribute(
      "href",
      "/reservations/res-bcn-002",
    );
    expect(screen.getByRole("link", { name: "BK-OPO-003" })).toHaveAttribute(
      "href",
      "/reservations/res-opo-003",
    );
  });

  it("navigates client-side when a reference is clicked", async () => {
    const fakes = createFakeReservations({
      list: async () => buildSeededReservations(),
    });
    const { user, router } = await renderWithProviders(
      <ReservationsListScreen />,
      { fakes },
    );

    await user.click(await screen.findByRole("link", { name: "BK-BCN-002" }));

    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/reservations/res-bcn-002"),
    );
  });

  it("shows the empty state when there are no reservations", async () => {
    const fakes = createFakeReservations({ list: async () => [] });
    await renderWithProviders(<ReservationsListScreen />, { fakes });

    expect(await screen.findByText("No reservations yet")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Bookings created in the customer app will appear here.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.getByText("0 total")).toBeInTheDocument();
  });

  it("shows an error state with a retry that refetches the list", async () => {
    let fail = true;
    const fakes = createFakeReservations({
      list: async () => {
        if (fail) throw serverError;
        return buildSeededReservations();
      },
    });
    const { user } = await renderWithProviders(<ReservationsListScreen />, {
      fakes,
    });

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Something went wrong");
    expect(alert).toHaveTextContent("We couldn't load this right now.");
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.queryByText(/ total$/)).not.toBeInTheDocument();
    expect(fakes.listFn).toHaveBeenCalledTimes(1);

    fail = false;
    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(
      await screen.findByRole("link", { name: "BK-LIS-001" }),
    ).toBeInTheDocument();
    expect(fakes.listFn).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
