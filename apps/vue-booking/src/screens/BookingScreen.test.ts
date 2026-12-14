import { screen, waitFor, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { toHotelId } from "@repo/hotel-catalog/domain";

import { makeCriteria, makeHotel, makeRoomType } from "../test/builders";
import {
  createCatalogContext,
  createReservationsFake,
  failingCatalogContext,
  renderWithProviders,
} from "../test/providers";
import BookingScreen from "./BookingScreen.vue";

const hotel = makeHotel();
const room = makeRoomType();
const catalog = createCatalogContext([{ hotel, roomTypes: [room] }]);

function renderBooking(roomTypeId: string = room.id) {
  const onNavigate = vi.fn();
  const fake = createReservationsFake();
  renderWithProviders(BookingScreen, {
    props: {
      hotelId: toHotelId("lisboa-plaza"),
      roomTypeId,
      criteria: makeCriteria(),
      onNavigate,
    },
    catalog,
    reservations: fake.context,
  });
  return { onNavigate, create: fake.create };
}

async function fillGuest(
  user: ReturnType<typeof userEvent.setup>,
  guest: { name?: string; email?: string; phone?: string },
) {
  if (guest.name)
    await user.type(screen.getByLabelText("Full name"), guest.name);
  if (guest.email) await user.type(screen.getByLabelText("Email"), guest.email);
  if (guest.phone) await user.type(screen.getByLabelText("Phone"), guest.phone);
}

describe("BookingScreen", () => {
  it("summarises the order from the catalog copy, trip and quoted rate", async () => {
    renderBooking();

    expect(
      await screen.findByRole("heading", { name: "Complete your booking" }),
    ).toBeVisible();
    expect(screen.getByRole("heading", { name: "Lisboa Plaza" })).toBeVisible();
    expect(screen.getByText("Lisbon · Portugal")).toBeVisible();
    expect(screen.getByText("Deluxe Double")).toBeVisible();
    expect(screen.getByText("1 king")).toBeVisible();
    expect(screen.getByText("Jul 1 – Jul 4 · 3 nights")).toBeVisible();
    expect(screen.getByText("€140.00 / night")).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Confirm booking · €420.00" }),
    ).toBeEnabled();
    expect(
      screen.getByRole("link", { name: "← Back to hotel" }),
    ).toHaveAttribute(
      "href",
      "/hotels/lisboa-plaza?destination=Lisbon&checkIn=2030-07-01&checkOut=2030-07-04&adults=2&children=0&rooms=1",
    );
  });

  it("does not create a reservation while the lead guest is invalid", async () => {
    const user = userEvent.setup();
    const { create, onNavigate } = renderBooking();
    await screen.findByLabelText("Full name");

    await user.click(screen.getByRole("button", { name: /Confirm booking/ }));

    await waitFor(() => {
      expect(screen.getByLabelText("Full name")).toBeInvalid();
    });
    expect(screen.getByLabelText("Email")).toBeInvalid();
    expect(screen.getByLabelText("Phone")).toBeInvalid();
    expect(create).not.toHaveBeenCalled();
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it("rejects a malformed email", async () => {
    const user = userEvent.setup();
    const { create } = renderBooking();
    await screen.findByLabelText("Full name");

    await fillGuest(user, {
      name: "Ana Ferreira",
      email: "not-an-email",
      phone: "+351 912 345 678",
    });
    await user.click(screen.getByRole("button", { name: /Confirm booking/ }));

    await waitFor(() => {
      expect(screen.getByLabelText("Email")).toBeInvalid();
    });
    expect(screen.getByLabelText("Full name")).toBeValid();
    expect(screen.getByLabelText("Phone")).toBeValid();
    expect(create).not.toHaveBeenCalled();
  });

  it("creates the reservation from the frozen snapshot, then navigates to it", async () => {
    const user = userEvent.setup();
    const { create, onNavigate } = renderBooking();
    await screen.findByLabelText("Full name");

    await fillGuest(user, {
      name: "Ana Ferreira",
      email: "ana@example.com",
      phone: "+351 912 345 678",
    });
    await user.click(
      screen.getByRole("button", { name: "Confirm booking · €420.00" }),
    );

    await waitFor(() => {
      expect(onNavigate).toHaveBeenCalledTimes(1);
    });
    expect(onNavigate).toHaveBeenCalledWith("/reservations/res-001");
    expect(create).toHaveBeenCalledTimes(1);
    expect(create.mock.calls[0]?.[0]).toMatchObject({
      hotelId: "lisboa-plaza",
      hotelName: "Lisboa Plaza",
      hotelLocation: { city: "Lisbon", country: "Portugal" },
      roomTypeId: "lisboa-plaza-deluxe-double",
      roomTypeName: "Deluxe Double",
      bedConfig: "1 king",
      tripContext: {
        checkIn: "2030-07-01",
        checkOut: "2030-07-04",
        adults: 2,
        children: 0,
        rooms: 1,
      },
      leadGuest: {
        fullName: "Ana Ferreira",
        email: "ana@example.com",
        phone: "+351 912 345 678",
      },
      pricePerNight: { amountMinorUnits: 14000, currency: "EUR" },
    });
  });

  it("shows a not-found state for a room the hotel does not offer", async () => {
    renderBooking("no-such-room");

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Room not found");
    expect(
      within(alert).getByRole("link", { name: "Back to hotel" }),
    ).toBeVisible();
    expect(screen.queryByLabelText("Full name")).not.toBeInTheDocument();
  });

  it("shows a retryable error state when the hotel cannot be loaded", async () => {
    renderWithProviders(BookingScreen, {
      props: {
        hotelId: toHotelId("lisboa-plaza"),
        roomTypeId: room.id,
        criteria: makeCriteria(),
        onNavigate: vi.fn(),
      },
      catalog: failingCatalogContext({ kind: "http", status: 500, body: null }),
      reservations: createReservationsFake().context,
    });

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Something went wrong");
    expect(within(alert).getByRole("button", { name: "Retry" })).toBeVisible();
  });
});
