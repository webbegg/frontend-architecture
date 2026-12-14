import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { buttonRecipe } from "@repo/ui/recipes";

import { Button } from "./Button";

describe("Button", () => {
  it("is a type=button styled by the shared recipe", () => {
    render(
      <Button tone="neutral" size="sm">
        Book now
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Book now" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveClass(
      ...buttonRecipe({ tone: "neutral", size: "sm" }).split(" "),
    );
  });

  it("calls onClick, and not while disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Save</Button>);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledOnce();

    rerender(
      <Button onClick={onClick} disabled>
        Save
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});
