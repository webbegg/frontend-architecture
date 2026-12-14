import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import GuestSelector from "./GuestSelector.vue";

const value = { adults: 2, children: 1, rooms: 1 };

describe("GuestSelector", () => {
  it("shows the current counts", () => {
    render(GuestSelector, { props: { modelValue: value } });
    expect(screen.getByText("Adults")).toBeInTheDocument();
    expect(screen.getByText("Children")).toBeInTheDocument();
    expect(screen.getByText("Rooms")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("emits the full next value when a count is increased", async () => {
    const user = userEvent.setup();
    const { emitted } = render(GuestSelector, { props: { modelValue: value } });

    await user.click(screen.getByRole("button", { name: "Increase adults" }));
    await user.click(screen.getByRole("button", { name: "Increase rooms" }));

    expect(emitted("update:modelValue")).toEqual([
      [{ adults: 3, children: 1, rooms: 1 }],
      [{ adults: 2, children: 1, rooms: 2 }],
    ]);
  });

  it("emits the full next value when a count is decreased", async () => {
    const user = userEvent.setup();
    const { emitted } = render(GuestSelector, {
      props: { modelValue: { adults: 3, children: 1, rooms: 2 } },
    });

    await user.click(screen.getByRole("button", { name: "Decrease children" }));

    expect(emitted("update:modelValue")).toEqual([
      [{ adults: 3, children: 0, rooms: 2 }],
    ]);
  });

  it("will not go below one adult, zero children or one room", async () => {
    const user = userEvent.setup();
    const { emitted } = render(GuestSelector, {
      props: { modelValue: { adults: 1, children: 0, rooms: 1 } },
    });

    for (const name of [
      "Decrease adults",
      "Decrease children",
      "Decrease rooms",
    ]) {
      const button = screen.getByRole("button", { name });
      expect(button).toBeDisabled();
      await user.click(button);
    }

    expect(emitted("update:modelValue")).toBeUndefined();
    expect(
      screen.getByRole("button", { name: "Increase children" }),
    ).toBeEnabled();
  });

  it("enables a decrease once the count is above its minimum", async () => {
    const { rerender } = render(GuestSelector, {
      props: { modelValue: { adults: 1, children: 0, rooms: 1 } },
    });
    expect(
      screen.getByRole("button", { name: "Decrease adults" }),
    ).toBeDisabled();

    await rerender({ modelValue: { adults: 2, children: 0, rooms: 1 } });
    expect(
      screen.getByRole("button", { name: "Decrease adults" }),
    ).toBeEnabled();
  });
});
