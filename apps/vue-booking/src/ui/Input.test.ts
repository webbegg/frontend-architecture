import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import Input from "./Input.vue";

describe("Input", () => {
  it("is a text box showing the model value and placeholder", () => {
    render(Input, {
      props: { modelValue: "Lisbon", placeholder: "Where are you going?" },
    });
    const input = screen.getByRole("textbox");
    expect(input).toHaveValue("Lisbon");
    expect(input).toHaveAttribute("placeholder", "Where are you going?");
  });

  it("emits the typed value", async () => {
    const user = userEvent.setup();
    const { emitted } = render(Input, { props: { modelValue: "" } });

    await user.type(screen.getByRole("textbox"), "P");

    expect(emitted("update:modelValue")).toEqual([["P"]]);
  });

  it("is only marked invalid when told so", async () => {
    const { rerender } = render(Input, { props: { modelValue: "" } });
    expect(screen.getByRole("textbox")).toBeValid();

    await rerender({ invalid: true });
    expect(screen.getByRole("textbox")).toBeInvalid();
  });
});
