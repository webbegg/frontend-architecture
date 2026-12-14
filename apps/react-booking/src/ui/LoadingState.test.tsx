import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LoadingState } from "./LoadingState";

describe("LoadingState", () => {
  it("is a status region with the default label", () => {
    render(<LoadingState />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading…");
  });

  it("uses a custom label", () => {
    render(<LoadingState label="Loading reservations…" />);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading reservations…",
    );
  });

  it("hides the decorative spinner from assistive tech", () => {
    const { container } = render(<LoadingState />);
    const spinner = container.querySelector("[aria-hidden='true']");
    expect(spinner).toBeInTheDocument();
    expect(spinner).toBeEmptyDOMElement();
  });
});
