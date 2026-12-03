import { describe, expect, it } from "vitest";
import { environmentSettingsResourceState } from "./environment-settings-resource-state";

describe("environmentSettingsResourceState", () => {
  it("keeps the editor unavailable when the initial request fails", () => {
    expect(environmentSettingsResourceState(true, true)).toBe("unavailable");
    expect(environmentSettingsResourceState(false, true)).toBe("unavailable");
  });

  it("shows loading only while the initial request is pending", () => {
    expect(environmentSettingsResourceState(true, false)).toBe("loading");
  });

  it("renders the editor after settings have loaded", () => {
    expect(environmentSettingsResourceState(false, false)).toBe("ready");
  });
});
