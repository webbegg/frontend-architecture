import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { linkRecipe } from "@repo/ui/recipes";

import { Link } from "./Link";

describe("Link", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("renders an anchor with the href as given when BASE_URL is '/'", () => {
    vi.stubEnv("BASE_URL", "/");
    render(<Link href="/reservations">Reservations</Link>);
    expect(screen.getByRole("link", { name: "Reservations" })).toHaveAttribute(
      "href",
      "/reservations",
    );
  });

  it("prefixes root-absolute hrefs with the deploy base", () => {
    vi.stubEnv("BASE_URL", "/frontend-architecture/react/");
    render(<Link href="/reservations">Reservations</Link>);
    expect(screen.getByRole("link", { name: "Reservations" })).toHaveAttribute(
      "href",
      "/frontend-architecture/react/reservations",
    );
  });

  it("passes external URLs through untouched", () => {
    vi.stubEnv("BASE_URL", "/frontend-architecture/react/");
    render(<Link href="https://example.com/docs">Docs</Link>);
    expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute(
      "href",
      "https://example.com/docs",
    );
  });

  it("styles through the shared recipe, inline by default", () => {
    render(<Link href="/a">Inline</Link>);
    expect(screen.getByRole("link", { name: "Inline" })).toHaveClass(
      ...linkRecipe({ variant: "inline" }).split(" "),
    );
  });

  it("supports the unstyled variant and extra classes", () => {
    render(
      <Link href="/a" variant="unstyled" className="rounded-md">
        Plain
      </Link>,
    );
    const link = screen.getByRole("link", { name: "Plain" });
    expect(link).toHaveClass(
      ...linkRecipe({ variant: "unstyled", class: "rounded-md" }).split(" "),
    );
    expect(link).not.toHaveClass("hover:underline");
  });

  it("lets aria-label override the visible text as the accessible name", () => {
    render(
      <Link href="/a" aria-label="Open reservation BK-1">
        →
      </Link>,
    );
    expect(
      screen.getByRole("link", { name: "Open reservation BK-1" }),
    ).toBeInTheDocument();
  });
});
