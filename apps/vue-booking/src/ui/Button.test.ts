import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { buttonRecipe } from "@repo/ui/recipes";

import Button from "./Button.vue";

describe("Button", () => {
  it("is a type=button styled by the shared recipe", () => {
    render(Button, {
      props: { tone: "neutral", size: "sm" },
      slots: { default: "Book now" },
    });
    const button = screen.getByRole("button", { name: "Book now" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveClass(
      ...buttonRecipe({ tone: "neutral", size: "sm" }).split(" "),
    );
  });

  it("emits click, and not while disabled", async () => {
    const user = userEvent.setup();
    const { emitted, rerender } = render(Button, {
      slots: { default: "Save" },
    });
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(emitted("click")).toHaveLength(1);

    await rerender({ disabled: true });
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(emitted("click")).toHaveLength(1);
  });
});
