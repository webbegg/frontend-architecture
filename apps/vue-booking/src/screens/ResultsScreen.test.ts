import { screen, within } from "@testing-library/vue";
import { describe, expect, it } from "vitest";

import { toHotelId } from "@repo/hotel-catalog/domain";

import { makeCriteria, makeHotel, makeRoomType } from "../test/builders";
import {
  createCatalogContext,
  failingCatalogContext,
  renderWithProviders,
} from "../test/providers";
import ResultsScreen from "./ResultsScreen.vue";

const lisbon = makeHotel();
const porto = makeHotel({
  id: toHotelId("porto-douro-view"),
  name: "Porto Douro View",
  location: { city: "Porto", country: "Portugal", address: "Rua 1" },
  starRating: 3,
  amenities: ["spa"],
});

const catalog = createCatalogContext([
  { hotel: lisbon, roomTypes: [makeRoomType()] },
  { hotel: porto, roomTypes: [] },
]);

describe("ResultsScreen", () => {
  it("shows a card for each hotel matching the destination", async () => {
    renderWithProviders(ResultsScreen, {
      props: { criteria: makeCriteria({ destination: "Lisbon" }) },
      catalog,
    });

    expect(screen.getByRole("status")).toHaveTextContent("Searching hotels…");

    const card = await screen.findByRole("link", { name: /Lisboa Plaza/ });
    expect(card).toHaveAttribute(
      "href",
      "/hotels/lisboa-plaza?destination=Lisbon&checkIn=2030-07-01&checkOut=2030-07-04&adults=2&children=0&rooms=1",
    );
    expect(within(card).getByText("Lisbon · Portugal")).toBeInTheDocument();
    expect(
      within(card).getByRole("img", { name: "4 out of 5 stars" }),
    ).toBeInTheDocument();
    expect(within(card).getByText("Wi-Fi")).toBeInTheDocument();
    expect(screen.queryByText("Porto Douro View")).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("lists every hotel the catalog returns for a broader destination", async () => {
    renderWithProviders(ResultsScreen, {
      props: { criteria: makeCriteria({ destination: "Portugal" }) },
      catalog,
    });

    expect(
      await screen.findByRole("link", { name: /Lisboa Plaza/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Porto Douro View/ }),
    ).toBeInTheDocument();
  });

  it("echoes the trip context and links back to an editable search", async () => {
    renderWithProviders(ResultsScreen, {
      props: { criteria: makeCriteria({ children: 1 }) },
      catalog,
    });

    expect(screen.getByRole("heading", { name: "Lisbon" })).toBeVisible();
    expect(
      screen.getByText("Jul 1 – Jul 4 · 2 adults · 1 child · 1 room"),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Edit search" })).toHaveAttribute(
      "href",
      "/?destination=Lisbon&checkIn=2030-07-01&checkOut=2030-07-04&adults=2&children=1&rooms=1",
    );
    await screen.findByRole("link", { name: /Lisboa Plaza/ });
  });

  it("shows the empty state when no hotel matches", async () => {
    renderWithProviders(ResultsScreen, {
      props: { criteria: makeCriteria({ destination: "Atlantis" }) },
      catalog,
    });

    expect(await screen.findByText("No hotels found")).toBeInTheDocument();
    expect(
      screen.getByText("Try searching for a different destination."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Lisboa Plaza/ })).toBeNull();
  });

  it("shows a retryable error state when the search fails", async () => {
    renderWithProviders(ResultsScreen, {
      props: { criteria: makeCriteria() },
      catalog: failingCatalogContext({ kind: "http", status: 500, body: null }),
    });

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Something went wrong");
    expect(within(alert).getByRole("button", { name: "Retry" })).toBeEnabled();
    expect(screen.queryByText("No hotels found")).not.toBeInTheDocument();
  });
});
