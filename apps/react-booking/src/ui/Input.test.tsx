import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { inputRecipe } from "@repo/ui/recipes";

import { Input } from "./Input";

function Controlled({ onChange }: { onChange?: (value: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <Input
      value={value}
      placeholder="Search"
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}

describe("Input", () => {
  it("is a text box showing its value and placeholder", () => {
    render(<Input value="Ana" onChange={() => {}} placeholder="Guest" />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveValue("Ana");
    expect(input).toHaveAttribute("placeholder", "Guest");
    expect(input).toHaveAttribute("type", "text");
  });

  it("reports the new string value (not the event) on each keystroke", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    await user.type(screen.getByRole("textbox"), "abc");
    expect(onChange.mock.calls).toEqual([["a"], ["ab"], ["abc"]]);
    expect(screen.getByRole("textbox")).toHaveValue("abc");
  });

  it("can be labelled through its id", () => {
    render(
      <>
        <label htmlFor="reason">Reason</label>
        <Input id="reason" value="" onChange={() => {}} />
      </>,
    );
    expect(screen.getByRole("textbox", { name: "Reason" })).toHaveAttribute(
      "id",
      "reason",
    );
  });

  it("honours the type prop", () => {
    render(<Input type="search" value="" onChange={() => {}} />);
    expect(screen.getByRole("searchbox")).toBeInTheDocument();
  });

  it("marks itself invalid and styles the invalid variant", () => {
    render(<Input invalid value="" onChange={() => {}} />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveClass(...inputRecipe({ invalid: true }).split(" "));
  });

  it("is not aria-invalid by default", () => {
    render(<Input value="" onChange={() => {}} />);
    const input = screen.getByRole("textbox");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).toHaveClass(...inputRecipe({}).split(" "));
    expect(input).not.toHaveClass("border-danger");
  });
});
