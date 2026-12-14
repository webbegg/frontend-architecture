import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ErrorState } from "./ErrorState";

describe("ErrorState", () => {
  it("is an alert announcing the title and message", () => {
    render(<ErrorState title="Oops" message="Something broke." />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Oops");
    expect(alert).toHaveTextContent("Something broke.");
  });

  it("renders no action without a label and a target", () => {
    const { rerender } = render(<ErrorState title="Oops" message="m" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();

    rerender(<ErrorState title="Oops" message="m" actionLabel="Retry" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();

    rerender(<ErrorState title="Oops" message="m" onAction={() => {}} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("renders a button that calls onAction", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(
      <ErrorState
        title="Oops"
        message="m"
        actionLabel="Retry"
        onAction={onAction}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(onAction).toHaveBeenCalledOnce();
  });

  it("renders a link when given an actionHref", () => {
    render(
      <ErrorState
        title="Gone"
        message="m"
        actionLabel="Back home"
        actionHref="/reservations"
      />,
    );
    expect(screen.getByRole("link", { name: "Back home" })).toHaveAttribute(
      "href",
      "/reservations",
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("prefers the button when both onAction and actionHref are given", () => {
    render(
      <ErrorState
        title="Oops"
        message="m"
        actionLabel="Retry"
        onAction={() => {}}
        actionHref="/x"
      />,
    );
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
