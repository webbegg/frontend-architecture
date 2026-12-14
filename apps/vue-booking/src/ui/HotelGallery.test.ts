import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import HotelGallery from "./HotelGallery.vue";

const images = ["/images/a.jpg", "/images/b.jpg", "/images/c.jpg"];

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("HotelGallery", () => {
  it("shows the first image as the hero, with the hotel as its name", () => {
    render(HotelGallery, { props: { images, alt: "Lisboa Plaza" } });
    expect(screen.getByRole("img", { name: "Lisboa Plaza" })).toHaveAttribute(
      "src",
      "/images/a.jpg",
    );
  });

  it("offers one labelled thumbnail per image, the first pressed", () => {
    render(HotelGallery, { props: { images, alt: "Lisboa Plaza" } });
    expect(screen.getAllByRole("button")).toHaveLength(3);
    expect(
      screen.getByRole("button", { name: "Show image 1 of 3" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: "Show image 2 of 3" }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("switches the hero image when a thumbnail is chosen", async () => {
    const user = userEvent.setup();
    render(HotelGallery, { props: { images, alt: "Lisboa Plaza" } });

    await user.click(screen.getByRole("button", { name: "Show image 3 of 3" }));

    expect(screen.getByRole("img", { name: "Lisboa Plaza" })).toHaveAttribute(
      "src",
      "/images/c.jpg",
    );
    expect(
      screen.getByRole("button", { name: "Show image 3 of 3" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: "Show image 1 of 3" }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("returns to the first image when the images change", async () => {
    const user = userEvent.setup();
    const { rerender } = render(HotelGallery, {
      props: { images, alt: "Lisboa Plaza" },
    });
    await user.click(screen.getByRole("button", { name: "Show image 2 of 3" }));

    await rerender({ images: ["/images/x.jpg", "/images/y.jpg"] });

    expect(screen.getByRole("img", { name: "Lisboa Plaza" })).toHaveAttribute(
      "src",
      "/images/x.jpg",
    );
  });

  it("has no thumbnails for a single image", () => {
    render(HotelGallery, {
      props: { images: ["/images/a.jpg"], alt: "Lisboa Plaza" },
    });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("prefixes hero and thumbnails with the deploy base", async () => {
    vi.stubEnv("BASE_URL", "/frontend-architecture/vue/");
    const user = userEvent.setup();
    render(HotelGallery, { props: { images, alt: "Lisboa Plaza" } });
    expect(screen.getByRole("img", { name: "Lisboa Plaza" })).toHaveAttribute(
      "src",
      "/frontend-architecture/vue/images/a.jpg",
    );

    await user.click(screen.getByRole("button", { name: "Show image 2 of 3" }));
    expect(screen.getByRole("img", { name: "Lisboa Plaza" })).toHaveAttribute(
      "src",
      "/frontend-architecture/vue/images/b.jpg",
    );
  });
});
