import { render, screen } from "@testing-library/vue";
import { describe, expect, it } from "vitest";

import EmptyState from "./EmptyState.vue";

describe("EmptyState", () => {
  it("shows its title and message, without actions", () => {
    render(EmptyState, {
      props: {
        title: "No hotels found",
        message: "Try searching for a different destination.",
      },
    });
    expect(screen.getByText("No hotels found")).toBeInTheDocument();
    expect(
      screen.getByText("Try searching for a different destination."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
