import { describe, expect, it } from "vitest";
import {
  systemFlowPath,
  systemRunDetailPath,
  systemRunsPath,
} from "./runNavigation";

describe("System Run navigation", () => {
  it("preserves the workspace when navigating to a System Run", () => {
    expect(systemRunDetailPath("acme & co", "payments/api", "run?1")).toBe(
      "/workspace/acme%20%26%20co/systems/payments%2Fapi/runs/run%3F1",
    );
  });

  it("uses the unscoped System Run route without a workspace", () => {
    expect(systemRunDetailPath(undefined, "payments/api", "run?1")).toBe(
      "/systems/payments%2Fapi/runs/run%3F1",
    );
    expect(systemRunsPath(undefined, "payments/api")).toBe(
      "/systems/payments%2Fapi/runs",
    );
  });

  it("preserves the workspace when returning to System Runs", () => {
    expect(systemRunsPath("acme & co", "payments/api")).toBe(
      "/workspace/acme%20%26%20co/systems/payments%2Fapi/runs",
    );
  });

  it("preserves the workspace when opening a Flow from System Runs", () => {
    expect(systemFlowPath("acme & co", "flow?1")).toBe(
      "/acme%20%26%20co/flows/flow%3F1",
    );
    expect(systemFlowPath(undefined, "flow?1")).toBe("/flows/flow%3F1");
  });
});
