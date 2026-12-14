import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { emptyStateRecipe } from "@repo/ui/recipes";

import { EmptyState } from "./EmptyState";

describe("EmptyState", () => {
  it("shows the title and message", () => {
    render(<EmptyState title="Nothing here" message="Come back later." />);
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    expect(screen.getByText("Come back later.")).toBeInTheDocument();
  });

  it("styles each slot through the shared recipe", () => {
    const { title, message } = emptyStateRecipe();
    render(<EmptyState title="Nothing here" message="Come back later." />);
    expect(screen.getByText("Nothing here")).toHaveClass(...title().split(" "));
    expect(screen.getByText("Come back later.")).toHaveClass(
      ...message().split(" "),
    );
  });

  it("is not an alert: an empty list is not a failure", () => {
    render(<EmptyState title="Nothing here" message="Come back later." />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
