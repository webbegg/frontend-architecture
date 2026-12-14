import { fireEvent, render, screen } from "@testing-library/vue";
import { describe, expect, it } from "vitest";

import DateInput from "./DateInput.vue";

describe("DateInput", () => {
  it("is a date input showing the model value", () => {
    render(DateInput, { props: { modelValue: "2030-07-01", id: "check-in" } });
    const input = screen.getByDisplayValue("2030-07-01");
    expect(input).toHaveAttribute("type", "date");
    expect(input).toHaveAttribute("id", "check-in");
  });

  it("emits the new value as the user changes the date", async () => {
    const { emitted } = render(DateInput, { props: { modelValue: "" } });
    const input = document.querySelector("input");
    expect(input).not.toBeNull();

    await fireEvent.update(input as HTMLInputElement, "2030-08-15");

    expect(emitted("update:modelValue")).toEqual([["2030-08-15"]]);
  });

  it("is only marked invalid when told so", async () => {
    const { rerender } = render(DateInput, { props: { modelValue: "" } });
    const input = document.querySelector("input") as HTMLInputElement;
    expect(input).not.toHaveAttribute("aria-invalid");

    await rerender({ invalid: true });
    expect(input).toBeInvalid();
    expect(input).toHaveAttribute("aria-invalid", "true");
  });
});
