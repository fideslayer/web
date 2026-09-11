import { describe, expect, it } from "vitest";
import { workspaceIdSystemPath } from "./workspace-id-system-path";

describe("workspaceIdSystemPath", () => {
  it("preserves encoded UUID Workspace and System scope for dashboard actions", () => {
    expect(workspaceIdSystemPath("workspace/north", "payments/api")).toBe(
      "/workspaces/workspace%2Fnorth/systems/payments%2Fapi",
    );
    expect(
      workspaceIdSystemPath("workspace/north", "payments/api", "runs/run%3F1"),
    ).toBe("/workspaces/workspace%2Fnorth/systems/payments%2Fapi/runs/run%3F1");
  });
});
