import { fireEvent, screen, waitFor } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { makeCriteria } from "../test/builders";
import { renderWithProviders } from "../test/providers";
import SearchScreen from "./SearchScreen.vue";

function renderSearch(
  props: { initialCriteria?: ReturnType<typeof makeCriteria> | null } = {},
) {
  const onSubmitNavigate = vi.fn();
  renderWithProviders(SearchScreen, {
    props: { onSubmitNavigate, ...props },
  });
  return { onSubmitNavigate };
}

describe("SearchScreen", () => {
  it("starts with an empty form and default guests", () => {
    renderSearch();
    expect(
      screen.getByRole("heading", { name: "Find your stay" }),
    ).toBeVisible();
    expect(screen.getByLabelText("Destination")).toHaveValue("");
    expect(screen.getByLabelText("Check-in")).toHaveValue("");
    expect(screen.getByLabelText("Check-out")).toHaveValue("");
    expect(
      screen.getByRole("button", { name: "Decrease adults" }),
    ).toBeEnabled();
    expect(
      screen.getByRole("button", { name: "Decrease rooms" }),
    ).toBeDisabled();
  });

  it("prefills the form from initialCriteria", () => {
    renderSearch({
      initialCriteria: makeCriteria({
        destination: "Porto",
        checkIn: "2030-09-10",
        checkOut: "2030-09-12",
        adults: 3,
        children: 1,
        rooms: 2,
      }),
    });
    expect(screen.getByLabelText("Destination")).toHaveValue("Porto");
    expect(screen.getByLabelText("Check-in")).toHaveValue("2030-09-10");
    expect(screen.getByLabelText("Check-out")).toHaveValue("2030-09-12");
    // Counts sit between each row's steppers; children > 0 can be decreased.
    expect(
      screen.getByRole("button", { name: "Decrease children" }),
    ).toBeEnabled();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("does not navigate and flags the fields when the form is invalid", async () => {
    const user = userEvent.setup();
    const { onSubmitNavigate } = renderSearch();

    await user.click(screen.getByRole("button", { name: "Search" }));

    await waitFor(() => {
      expect(screen.getByLabelText("Destination")).toBeInvalid();
    });
    expect(screen.getByLabelText("Check-in")).toBeInvalid();
    expect(onSubmitNavigate).not.toHaveBeenCalled();
  });

  it("rejects a check-out that is not after check-in", async () => {
    const user = userEvent.setup();
    const { onSubmitNavigate } = renderSearch({
      initialCriteria: makeCriteria({
        checkIn: "2030-07-04",
        checkOut: "2030-07-04",
      }),
    });

    await user.click(screen.getByRole("button", { name: "Search" }));

    await waitFor(() => {
      expect(screen.getByLabelText("Check-out")).toBeInvalid();
    });
    expect(
      screen.getByText("Check-out must be after check-in"),
    ).toBeInTheDocument();
    expect(onSubmitNavigate).not.toHaveBeenCalled();
  });

  it("navigates with the encoded query string on a valid submit", async () => {
    const user = userEvent.setup();
    const { onSubmitNavigate } = renderSearch();

    await user.type(screen.getByLabelText("Destination"), "  Lisbon ");
    await fireEvent.update(screen.getByLabelText("Check-in"), "2030-07-01");
    await fireEvent.update(screen.getByLabelText("Check-out"), "2030-07-04");
    await user.click(screen.getByRole("button", { name: "Increase adults" }));
    await user.click(screen.getByRole("button", { name: "Increase children" }));
    await user.click(screen.getByRole("button", { name: "Search" }));

    await waitFor(() => {
      expect(onSubmitNavigate).toHaveBeenCalledTimes(1);
    });
    const [queryString] = onSubmitNavigate.mock.calls[0] as [string];
    expect(Object.fromEntries(new URLSearchParams(queryString))).toEqual({
      destination: "Lisbon",
      checkIn: "2030-07-01",
      checkOut: "2030-07-04",
      adults: "3",
      children: "1",
      rooms: "1",
    });
  });

  it("re-submits prefilled criteria unchanged", async () => {
    const user = userEvent.setup();
    const { onSubmitNavigate } = renderSearch({
      initialCriteria: makeCriteria(),
    });

    await user.click(screen.getByRole("button", { name: "Search" }));

    await waitFor(() => {
      expect(onSubmitNavigate).toHaveBeenCalledWith(
        "destination=Lisbon&checkIn=2030-07-01&checkOut=2030-07-04&adults=2&children=0&rooms=1",
      );
    });
  });
});
