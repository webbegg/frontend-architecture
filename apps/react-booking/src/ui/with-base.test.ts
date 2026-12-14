import { afterEach, describe, expect, it, vi } from "vitest";

import { withBase } from "./with-base";

describe("withBase", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is the identity for every URL when BASE_URL is '/'", () => {
    vi.stubEnv("BASE_URL", "/");
    expect(withBase("/reservations")).toBe("/reservations");
    expect(withBase("/")).toBe("/");
    expect(withBase("https://example.com/x")).toBe("https://example.com/x");
  });

  it("prefixes root-absolute paths with a subpath BASE_URL", () => {
    vi.stubEnv("BASE_URL", "/frontend-architecture/react/");
    expect(withBase("/reservations")).toBe(
      "/frontend-architecture/react/reservations",
    );
    expect(withBase("/")).toBe("/frontend-architecture/react/");
  });

  it("leaves relative, protocol-relative and absolute URLs alone", () => {
    vi.stubEnv("BASE_URL", "/frontend-architecture/react/");
    expect(withBase("reservations")).toBe("reservations");
    expect(withBase("//cdn.example.com/a.png")).toBe("//cdn.example.com/a.png");
    expect(withBase("https://example.com/x")).toBe("https://example.com/x");
    expect(withBase("#top")).toBe("#top");
  });
});
