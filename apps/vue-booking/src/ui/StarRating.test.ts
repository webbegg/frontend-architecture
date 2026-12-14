import { render, screen } from "@testing-library/vue";
import { describe, expect, it } from "vitest";

import StarRating from "./StarRating.vue";

describe("StarRating", () => {
  it.each([1, 3, 5] as const)(
    "announces a rating of %i as an accessible image",
    (rating) => {
      render(StarRating, { props: { rating } });
      expect(
        screen.getByRole("img", { name: `${rating} out of 5 stars` }),
      ).toBeInTheDocument();
    },
  );

  it("hides the individual star glyphs from assistive tech", () => {
    const { container } = render(StarRating, { props: { rating: 4 } });
    const glyphs = container.querySelectorAll("svg");
    expect(glyphs).toHaveLength(5);
    for (const glyph of glyphs) {
      expect(glyph).toHaveAttribute("aria-hidden", "true");
    }
  });

  it("updates the announced rating when it changes", async () => {
    const { rerender } = render(StarRating, { props: { rating: 2 } });
    await rerender({ rating: 5 });
    expect(
      screen.getByRole("img", { name: "5 out of 5 stars" }),
    ).toBeInTheDocument();
  });
});
