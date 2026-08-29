import { describe, expect, it } from "vitest";
import { runSetupPathForFlow } from "./run-setup-flow-path";

describe("runSetupPathForFlow", () => {
  it("preserves the workspace and encodes the selected Flow", () => {
    expect(runSetupPathForFlow("acme & co", "flow/1?draft")).toBe(
      "/acme%20%26%20co/runs/new?flow=flow%2F1%3Fdraft",
    );
  });

  it("uses the unscoped run setup when no workspace is present", () => {
    expect(runSetupPathForFlow(undefined, "flow-1")).toBe(
      "/runs/new?flow=flow-1",
    );
  });
});
