import { render, screen } from "@testing-library/vue";
import { describe, expect, it } from "vitest";

import LoadingState from "./LoadingState.vue";

describe("LoadingState", () => {
  it("is a status region with a default label", () => {
    render(LoadingState);
    expect(screen.getByRole("status")).toHaveTextContent("Loading…");
  });

  it("uses a custom label when given", () => {
    render(LoadingState, { props: { label: "Searching hotels…" } });
    expect(screen.getByRole("status")).toHaveTextContent("Searching hotels…");
  });
});
