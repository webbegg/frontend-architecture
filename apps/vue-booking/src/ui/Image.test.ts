import { render, screen } from "@testing-library/vue";
import { afterEach, describe, expect, it, vi } from "vitest";

import Image from "./Image.vue";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Image", () => {
  it("exposes its alt text as the accessible name", () => {
    render(Image, { props: { src: "/images/a.jpg", alt: "Hotel lobby" } });
    expect(
      screen.getByRole("img", { name: "Hotel lobby" }),
    ).toBeInTheDocument();
  });

  it("leaves root-absolute sources untouched when the base is /", () => {
    render(Image, { props: { src: "/images/a.jpg", alt: "Hotel lobby" } });
    expect(screen.getByRole("img", { name: "Hotel lobby" })).toHaveAttribute(
      "src",
      "/images/a.jpg",
    );
  });

  it("prefixes root-absolute sources with the deploy base", () => {
    vi.stubEnv("BASE_URL", "/frontend-architecture/vue/");
    render(Image, { props: { src: "/images/a.jpg", alt: "Hotel lobby" } });
    expect(screen.getByRole("img", { name: "Hotel lobby" })).toHaveAttribute(
      "src",
      "/frontend-architecture/vue/images/a.jpg",
    );
  });

  it("passes absolute URLs through under a base", () => {
    vi.stubEnv("BASE_URL", "/frontend-architecture/vue/");
    render(Image, {
      props: { src: "https://cdn.example.com/a.jpg", alt: "Remote" },
    });
    expect(screen.getByRole("img", { name: "Remote" })).toHaveAttribute(
      "src",
      "https://cdn.example.com/a.jpg",
    );
  });
});
