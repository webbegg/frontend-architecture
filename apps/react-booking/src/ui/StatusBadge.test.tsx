import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { badgeRecipe } from "@repo/ui/recipes";

import { StatusBadge } from "./StatusBadge";

describe("StatusBadge", () => {
  it("shows its label as text", () => {
    render(<StatusBadge label="Confirmed" tone="success" />);
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
  });

  it.each(["neutral", "primary", "success", "warning", "danger"] as const)(
    "paints the %s tone with the shared recipe",
    (tone) => {
      render(<StatusBadge label="State" tone={tone} />);
      expect(screen.getByText("State")).toHaveClass(
        ...badgeRecipe({ tone }).split(" "),
      );
    },
  );

  it("defaults to the neutral tone", () => {
    render(<StatusBadge label="Cancelled" />);
    expect(screen.getByText("Cancelled")).toHaveClass(
      ...badgeRecipe({ tone: "neutral" }).split(" "),
    );
  });
});
