import { describe, expect, it } from "vitest";
import { runSetupPathForSystem } from "./run-setup-system-path";

describe("runSetupPathForSystem", () => {
  it("preserves the workspace and encodes the selected System", () => {
    expect(runSetupPathForSystem("acme & co", "system/1?draft")).toBe(
      "/acme%20%26%20co/runs/new?system=system%2F1%3Fdraft",
    );
  });

  it("uses the global run setup when no workspace is present", () => {
    expect(runSetupPathForSystem(undefined, "system-1")).toBe(
      "/runs/new?system=system-1",
    );
  });
});
