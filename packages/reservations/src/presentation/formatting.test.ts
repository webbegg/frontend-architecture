import { describe, expect, it } from "vitest";

import { formatDay, formatMoney, formatNights, formatStayDates } from "./formatting.js";

describe("formatDay", () => {
  it("renders an ISO date as a short month + day", () => {
    expect(formatDay("2026-08-10")).toBe("Aug 10");
  });

  it("drops the time-of-day of an ISO datetime, timezone-free (ADR 0005)", () => {
    // 08:40 UTC would not roll to the previous day under any local timezone —
    // the date part is read textually, never through Date.
    expect(formatDay("2026-07-02T08:40:00.000Z")).toBe("Jul 2");
  });
});

describe("formatStayDates", () => {
  it("renders a check-in – check-out range", () => {
    expect(formatStayDates({ checkIn: "2026-08-10", checkOut: "2026-08-14" })).toBe(
      "Aug 10 – Aug 14",
    );
  });
});

describe("formatNights", () => {
  it("pluralizes", () => {
    expect(formatNights(1)).toBe("1 night");
    expect(formatNights(4)).toBe("4 nights");
  });
});

describe("formatMoney", () => {
  it("renders integer minor units as a EUR display string", () => {
    expect(formatMoney({ amountMinorUnits: 24000, currency: "EUR" })).toBe(
      "€240.00",
    );
    expect(formatMoney({ amountMinorUnits: 31050, currency: "EUR" })).toBe(
      "€310.50",
    );
  });
});
