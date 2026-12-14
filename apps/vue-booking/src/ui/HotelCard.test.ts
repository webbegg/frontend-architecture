import { render, screen, within } from "@testing-library/vue";
import { afterEach, describe, expect, it, vi } from "vitest";

import HotelCard from "./HotelCard.vue";

const props = {
  name: "Lisboa Plaza",
  locationLabel: "Lisbon · Portugal",
  starRating: 4 as const,
  imageSrc: "/images/lisboa-plaza.jpg",
  imageAlt: "Lisboa Plaza facade",
  amenities: [
    { icon: "wifi" as const, label: "Wi-Fi" },
    { icon: "pool" as const, label: "Pool" },
  ],
  href: "/hotels/lisboa-plaza?destination=Lisbon",
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("HotelCard", () => {
  it("presents the hotel as a single link with its key facts", () => {
    render(HotelCard, { props });
    const card = screen.getByRole("link");
    expect(card).toHaveAttribute("href", props.href);
    expect(within(card).getByText("Lisboa Plaza")).toBeInTheDocument();
    expect(within(card).getByText("Lisbon · Portugal")).toBeInTheDocument();
    expect(
      within(card).getByRole("img", { name: "4 out of 5 stars" }),
    ).toBeInTheDocument();
    expect(
      within(card).getByRole("img", { name: "Lisboa Plaza facade" }),
    ).toHaveAttribute("src", "/images/lisboa-plaza.jpg");
  });

  it("lists the amenities it is given", () => {
    render(HotelCard, { props });
    const items = screen.getAllByRole("listitem");
    expect(items.map((item) => item.textContent?.trim())).toEqual([
      "Wi-Fi",
      "Pool",
    ]);
  });

  it("prefixes the link and image with the deploy base", () => {
    vi.stubEnv("BASE_URL", "/frontend-architecture/vue/");
    render(HotelCard, { props });
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/frontend-architecture/vue/hotels/lisboa-plaza?destination=Lisbon",
    );
    expect(
      screen.getByRole("img", { name: "Lisboa Plaza facade" }),
    ).toHaveAttribute(
      "src",
      "/frontend-architecture/vue/images/lisboa-plaza.jpg",
    );
  });
});
