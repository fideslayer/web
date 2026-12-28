import { describe, expect, it } from "vitest";

import { systemSettingsResourceState } from "./system-settings-resource-state";

describe("systemSettingsResourceState", () => {
  it("waits for the System before exposing its settings", () => {
    expect(
      systemSettingsResourceState({
        hasSystem: false,
        isError: false,
        isPending: true,
      }),
    ).toBe("loading");
  });

  it("keeps unavailable and missing Systems out of destructive settings", () => {
    expect(
      systemSettingsResourceState({
        hasSystem: false,
        isError: true,
        isPending: false,
      }),
    ).toBe("unavailable");
    expect(
      systemSettingsResourceState({
        hasSystem: false,
        isError: false,
        isPending: false,
      }),
    ).toBe("missing");
  });

  it("becomes ready once the System is available", () => {
    expect(
      systemSettingsResourceState({
        hasSystem: true,
        isError: false,
        isPending: false,
      }),
    ).toBe("ready");
  });
});
