import { describe, expect, it } from "vitest";

import { environmentSystemResourceState } from "./environment-system-resource-state";

describe("environmentSystemResourceState", () => {
  it("keeps Environment controls hidden while its System is loading", () => {
    expect(
      environmentSystemResourceState({
        hasSystem: false,
        isError: false,
        isPending: true,
      }),
    ).toBe("loading");
  });

  it("distinguishes an unavailable System from one that no longer exists", () => {
    expect(
      environmentSystemResourceState({
        hasSystem: false,
        isError: true,
        isPending: false,
      }),
    ).toBe("unavailable");
    expect(
      environmentSystemResourceState({
        hasSystem: false,
        isError: false,
        isPending: false,
      }),
    ).toBe("missing");
  });

  it("allows Environment controls only for a loaded System", () => {
    expect(
      environmentSystemResourceState({
        hasSystem: true,
        isError: false,
        isPending: false,
      }),
    ).toBe("ready");
  });
});
