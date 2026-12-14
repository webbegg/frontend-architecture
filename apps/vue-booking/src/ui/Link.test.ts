import { render, screen } from "@testing-library/vue";
import { afterEach, describe, expect, it, vi } from "vitest";

import { linkRecipe } from "@repo/ui/recipes";

import Link from "./Link.vue";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Link", () => {
  it("renders an anchor with its slot content, styled by the recipe", () => {
    render(Link, { props: { href: "/search" }, slots: { default: "Search" } });
    const link = screen.getByRole("link", { name: "Search" });
    expect(link).toHaveClass(...linkRecipe({}).split(" "));
  });

  it("applies the requested variant", () => {
    render(Link, {
      props: { href: "/", variant: "unstyled" },
      slots: { default: "Home" },
    });
    expect(screen.getByRole("link", { name: "Home" })).toHaveClass(
      ...linkRecipe({ variant: "unstyled" }).split(" "),
    );
  });

  it("leaves root-absolute paths untouched when the base is /", () => {
    render(Link, { props: { href: "/search" }, slots: { default: "Search" } });
    expect(screen.getByRole("link", { name: "Search" })).toHaveAttribute(
      "href",
      "/search",
    );
  });

  it("prefixes root-absolute paths with the deploy base", () => {
    vi.stubEnv("BASE_URL", "/frontend-architecture/vue/");
    render(Link, { props: { href: "/search" }, slots: { default: "Search" } });
    expect(screen.getByRole("link", { name: "Search" })).toHaveAttribute(
      "href",
      "/frontend-architecture/vue/search",
    );
  });

  it("passes external and protocol-relative URLs through under a base", () => {
    vi.stubEnv("BASE_URL", "/frontend-architecture/vue/");
    render(Link, {
      props: { href: "https://example.com/a" },
      slots: { default: "External" },
    });
    render(Link, {
      props: { href: "//cdn.example.com/a" },
      slots: { default: "Protocol relative" },
    });
    expect(screen.getByRole("link", { name: "External" })).toHaveAttribute(
      "href",
      "https://example.com/a",
    );
    expect(
      screen.getByRole("link", { name: "Protocol relative" }),
    ).toHaveAttribute("href", "//cdn.example.com/a");
  });
});
