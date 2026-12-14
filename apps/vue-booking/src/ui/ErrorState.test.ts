import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import ErrorState from "./ErrorState.vue";

const base = { title: "Something went wrong", message: "Please try again." };

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("ErrorState", () => {
  it("is announced as an alert with its title and message", () => {
    render(ErrorState, { props: base });
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Something went wrong");
    expect(alert).toHaveTextContent("Please try again.");
  });

  it("offers no action unless one is labelled", () => {
    render(ErrorState, { props: base });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("emits action from a button when the action has no href", async () => {
    const user = userEvent.setup();
    const { emitted } = render(ErrorState, {
      props: { ...base, actionLabel: "Retry" },
    });

    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(emitted("action")).toHaveLength(1);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("renders the action as a link when it has an href", () => {
    render(ErrorState, {
      props: { ...base, actionLabel: "Go home", actionHref: "/" },
    });
    expect(screen.getByRole("link", { name: "Go home" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("prefixes the action link with the deploy base", () => {
    vi.stubEnv("BASE_URL", "/frontend-architecture/vue/");
    render(ErrorState, {
      props: { ...base, actionLabel: "Go home", actionHref: "/search" },
    });
    expect(screen.getByRole("link", { name: "Go home" })).toHaveAttribute(
      "href",
      "/frontend-architecture/vue/search",
    );
  });
});
