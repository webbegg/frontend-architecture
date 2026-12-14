import { render, screen } from "@testing-library/vue";
import { describe, expect, it } from "vitest";

import AmenityList from "./AmenityList.vue";

describe("AmenityList", () => {
  it("lists each amenity by its label", () => {
    render(AmenityList, {
      props: {
        items: [
          { icon: "wifi", label: "Wi-Fi" },
          { icon: "spa", label: "Spa" },
        ],
        variant: "full",
      },
    });
    const items = screen.getAllByRole("listitem");
    expect(items.map((item) => item.textContent?.trim())).toEqual([
      "Wi-Fi",
      "Spa",
    ]);
  });

  it("renders an empty list when there are no amenities", () => {
    render(AmenityList, { props: { items: [] } });
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });
});
