import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RootLayout } from "./RootLayout";

describe("RootLayout", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("links to the reservations list", () => {
    render(<RootLayout>content</RootLayout>);
    expect(screen.getByRole("link", { name: "Reservations" })).toHaveAttribute(
      "href",
      "/reservations",
    );
  });

  it("honours the deploy base in the nav link", () => {
    vi.stubEnv("BASE_URL", "/frontend-architecture/react/");
    render(<RootLayout>content</RootLayout>);
    expect(screen.getByRole("link", { name: "Reservations" })).toHaveAttribute(
      "href",
      "/frontend-architecture/react/reservations",
    );
  });

  it("renders its children in the main landmark", () => {
    render(
      <RootLayout>
        <p>Page body</p>
      </RootLayout>,
    );
    expect(screen.getByRole("main")).toContainElement(
      screen.getByText("Page body"),
    );
  });

  it("names the console and signposts Hotels and Settings as disabled, not links", () => {
    render(<RootLayout>content</RootLayout>);
    expect(screen.getByText("Reservations Admin")).toBeInTheDocument();
    for (const name of ["Hotels", "Settings"]) {
      expect(screen.getByText(name)).toHaveAttribute("aria-disabled", "true");
      expect(screen.queryByRole("link", { name })).not.toBeInTheDocument();
    }
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });
});
