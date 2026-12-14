import { render, screen } from "@testing-library/vue";
import { describe, expect, it } from "vitest";

import RoomCard from "./RoomCard.vue";

// The Vue RoomCard is presentational: selection lives in the screen (the
// "Select" button next to the card), so the card itself emits nothing.
describe("RoomCard", () => {
  it("presents the room's name, capacity, bed and description", () => {
    render(RoomCard, {
      props: {
        name: "Deluxe Double",
        description: "Spacious double with a city view.",
        sleepsLabel: "Sleeps 2",
        bedConfig: "1 king",
      },
    });
    expect(screen.getByText("Deluxe Double")).toBeInTheDocument();
    expect(screen.getByText("Sleeps 2")).toBeInTheDocument();
    expect(screen.getByText("1 king")).toBeInTheDocument();
    expect(
      screen.getByText("Spacious double with a city view."),
    ).toBeInTheDocument();
  });

  it("renders no interactive controls of its own", () => {
    render(RoomCard, {
      props: {
        name: "Deluxe Double",
        description: "d",
        sleepsLabel: "Sleeps 2",
        bedConfig: "1 king",
      },
    });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
