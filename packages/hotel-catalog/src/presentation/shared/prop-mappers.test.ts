import { describe, expect, it } from "vitest";

import { toHotelId, type Hotel } from "../../domain/hotel.js";
import { toRoomTypeId } from "../../domain/room-type.js";
import {
  hotelToCardProps,
  hotelToDetailsHeaderProps,
  roomTypeToCardProps,
} from "./prop-mappers.js";

const criteria = {
  destination: "lisbon",
  checkIn: "2026-03-03",
  checkOut: "2026-03-07",
  adults: 2,
  children: 0,
  rooms: 1,
};

// The dense hotel: six amenities, but a card shows at most four.
const belem: Hotel = {
  id: toHotelId("belem-riverside"),
  name: "Belém Riverside",
  location: { city: "Lisbon", country: "Portugal", address: "" },
  description: "",
  starRating: 5,
  amenities: ["wifi", "pool", "spa", "parking", "gym", "restaurant"],
  images: ["/images/hotels/belem-riverside-1.svg"],
};

describe("hotelToCardProps", () => {
  it("builds card view-model props from a domain hotel", () => {
    const props = hotelToCardProps(belem, criteria);

    expect(props.name).toBe("Belém Riverside");
    expect(props.locationLabel).toBe("Lisbon · Portugal");
    expect(props.starRating).toBe(5);
    expect(props.imageSrc).toBe("/images/hotels/belem-riverside-1.svg");
    expect(props.imageAlt).toBe("Belém Riverside");
  });

  it("caps amenities at four display entries", () => {
    const props = hotelToCardProps(belem, criteria);

    expect(props.amenities).toEqual([
      { icon: "wifi", label: "Wi-Fi" },
      { icon: "pool", label: "Pool" },
      { icon: "spa", label: "Spa" },
      { icon: "parking", label: "Parking" },
    ]);
  });

  it("links to details with the full criteria riding along (S3)", () => {
    const href = hotelToCardProps(belem, criteria).detailsHref;
    const url = new URL(href, "http://app.test");

    expect(url.pathname).toBe("/hotels/belem-riverside");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      destination: "lisbon",
      checkIn: "2026-03-03",
      checkOut: "2026-03-07",
      adults: "2",
      children: "0",
      rooms: "1",
    });
  });
});

describe("hotelToDetailsHeaderProps", () => {
  it("builds the S3 header: name, stars, one-line address, full amenity list", () => {
    const plaza: Hotel = {
      ...belem,
      id: toHotelId("lisboa-plaza"),
      name: "Lisboa Plaza",
      location: {
        city: "Lisbon",
        country: "Portugal",
        address: "Travessa do Salitre 7",
      },
      starRating: 4,
      amenities: ["wifi", "pool", "spa", "parking", "gym", "restaurant"],
    };

    const props = hotelToDetailsHeaderProps(plaza);

    expect(props.name).toBe("Lisboa Plaza");
    expect(props.starRating).toBe(4);
    expect(props.addressLine).toBe("Travessa do Salitre 7, Lisbon, Portugal");
    // Full list on details — no four-item cap here.
    expect(props.amenities).toHaveLength(6);
    expect(props.amenities[5]).toEqual({
      icon: "restaurant",
      label: "Restaurant",
    });
  });
});

describe("roomTypeToCardProps", () => {
  it("renders capacity as a sleeps label — no availability language", () => {
    const props = roomTypeToCardProps({
      id: toRoomTypeId("lisboa-plaza-deluxe-double"),
      hotelId: toHotelId("lisboa-plaza"),
      name: "Deluxe Double",
      description: "Street-facing double with a writing desk.",
      maxOccupancy: 2,
      bedConfig: "1 king",
    });

    expect(props).toEqual({
      name: "Deluxe Double",
      description: "Street-facing double with a writing desk.",
      sleepsLabel: "Sleeps 2",
      bedConfig: "1 king",
    });
  });
});
