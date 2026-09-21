import { describe, expect, it } from "vitest";
import { runSetupPathForFlow } from "./run-setup-flow-path";

describe("runSetupPathForFlow", () => {
  it("preserves the workspace and encodes the selected Flow", () => {
    expect(runSetupPathForFlow("acme & co", "flow/1?draft")).toBe(
      "/acme%20%26%20co/runs/new?flow=flow%2F1%3Fdraft",
    );
  });

  it("keeps the originating Flow catalog available from Run setup", () => {
    expect(
      runSetupPathForFlow(
        "development",
        "flow-1",
        "/workspace/development/systems/payments/flows?query=checkout",
      ),
    ).toBe(
      "/development/runs/new?flow=flow-1&returnTo=%2Fworkspace%2Fdevelopment%2Fsystems%2Fpayments%2Fflows%3Fquery%3Dcheckout",
    );
  });

  it("preserves the canonical named Workspace catalog return location", () => {
    expect(
      runSetupPathForFlow(
        "development",
        "flow-1",
        "/development/systems/payments/flows?query=checkout",
      ),
    ).toBe(
      "/development/runs/new?flow=flow-1&returnTo=%2Fdevelopment%2Fsystems%2Fpayments%2Fflows%3Fquery%3Dcheckout",
    );
  });

  it("uses the unscoped run setup when no workspace is present", () => {
    expect(runSetupPathForFlow(undefined, "flow-1")).toBe(
      "/runs/new?flow=flow-1",
    );
  });
});
