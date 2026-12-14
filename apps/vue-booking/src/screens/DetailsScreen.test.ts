import { screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { toHotelId, toRoomTypeId } from "@repo/hotel-catalog/domain";

import { eur, makeCriteria, makeHotel, makeRoomType } from "../test/builders";
import {
  createCatalogContext,
  createReservationsFake,
  failingCatalogContext,
  renderWithProviders,
} from "../test/providers";
import DetailsScreen from "./DetailsScreen.vue";

const hotel = makeHotel();
const deluxe = makeRoomType();
const twin = makeRoomType({
  id: toRoomTypeId("lisboa-plaza-courtyard-twin"),
  name: "Courtyard Twin",
  description: "Two twin beds overlooking the courtyard.",
  maxOccupancy: 2,
  bedConfig: "2 twins",
});

const catalog = createCatalogContext([{ hotel, roomTypes: [deluxe, twin] }]);
const rates: Record<string, number> = {
  [deluxe.id]: 14000,
  [twin.id]: 11000,
};
const reservations = {
  ...createReservationsFake().context,
  rateForRoom: (id: string) => eur(rates[id] ?? 0),
};

function renderDetails(
  criteria = makeCriteria() as ReturnType<typeof makeCriteria> | null,
) {
  const onNavigate = vi.fn();
  renderWithProviders(DetailsScreen, {
    props: { hotelId: toHotelId("lisboa-plaza"), criteria, onNavigate },
    catalog,
    reservations,
  });
  return { onNavigate };
}

describe("DetailsScreen", () => {
  it("shows the hotel header, description and amenities", async () => {
    renderDetails();

    expect(
      await screen.findByRole("heading", { name: "Lisboa Plaza", level: 1 }),
    ).toBeVisible();
    expect(
      screen.getByText("Av. da Liberdade 1, Lisbon, Portugal"),
    ).toBeVisible();
    expect(screen.getByRole("img", { name: "4 out of 5 stars" })).toBeVisible();
    expect(screen.getByText("A grand hotel on the main avenue.")).toBeVisible();
    expect(screen.getByText("Wi-Fi")).toBeVisible();
    expect(screen.getByText("Pool")).toBeVisible();
    expect(screen.getByRole("img", { name: "Lisboa Plaza" })).toHaveAttribute(
      "src",
      "/images/lisboa-plaza-1.jpg",
    );
  });

  it("lists the room types with their quoted nightly rate", async () => {
    renderDetails();

    expect(
      await screen.findByRole("heading", { name: "Room types" }),
    ).toBeVisible();
    expect(screen.getByText("Deluxe Double")).toBeVisible();
    expect(screen.getByText("Courtyard Twin")).toBeVisible();
    expect(screen.getAllByText("Sleeps 2")).toHaveLength(2);
    expect(screen.getByText("1 king")).toBeVisible();
    expect(screen.getByText("2 twins")).toBeVisible();
    expect(screen.getByText(/€140\.00/)).toBeVisible();
    expect(screen.getByText(/€110\.00/)).toBeVisible();
    expect(screen.getAllByRole("button", { name: "Select" })).toHaveLength(2);
  });

  it("echoes the trip context and links back to the results", async () => {
    renderDetails();

    expect(
      await screen.findByText("Jul 1 – Jul 4 · 2 adults · 1 room"),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: "← Back to results" }),
    ).toHaveAttribute(
      "href",
      "/search?destination=Lisbon&checkIn=2030-07-01&checkOut=2030-07-04&adults=2&children=0&rooms=1",
    );
  });

  it("navigates to the booking path carrying the criteria when a room is selected", async () => {
    const user = userEvent.setup();
    const { onNavigate } = renderDetails();
    // Rooms render in catalog order: Deluxe Double, then Courtyard Twin.
    const selects = await screen.findAllByRole("button", { name: "Select" });
    await user.click(selects[1]!);

    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith(
      "/hotels/lisboa-plaza/book/lisboa-plaza-courtyard-twin?destination=Lisbon&checkIn=2030-07-01&checkOut=2030-07-04&adults=2&children=0&rooms=1",
    );
  });

  it("sends a direct visit without dates back to search when a room is selected", async () => {
    const user = userEvent.setup();
    const { onNavigate } = renderDetails(null);

    expect(
      await screen.findByRole("link", { name: "← Back to search" }),
    ).toHaveAttribute("href", "/");
    const selects = await screen.findAllByRole("button", { name: "Select" });
    await user.click(selects[0]!);

    expect(onNavigate).toHaveBeenCalledWith("/");
  });

  it("shows a not-found state for an unknown hotel", async () => {
    renderWithProviders(DetailsScreen, {
      props: {
        hotelId: toHotelId("nope"),
        criteria: makeCriteria(),
        onNavigate: vi.fn(),
      },
      catalog: failingCatalogContext({ kind: "http", status: 404, body: null }),
      reservations,
    });

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Hotel not found");
    expect(
      within(alert).getByRole("link", { name: "Go home" }),
    ).toHaveAttribute("href", "/");
  });

  it("shows a retryable error state for other failures", async () => {
    renderWithProviders(DetailsScreen, {
      props: {
        hotelId: toHotelId("lisboa-plaza"),
        criteria: makeCriteria(),
        onNavigate: vi.fn(),
      },
      catalog: failingCatalogContext({ kind: "timeout" }),
      reservations,
    });

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Something went wrong");
    expect(within(alert).getByRole("button", { name: "Retry" })).toBeVisible();
  });
});
