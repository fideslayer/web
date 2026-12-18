import { describe, expect, it } from "vitest";
import { systemDashboardPaths } from "./system-dashboard-paths";

describe("systemDashboardPaths", () => {
  it("keeps every action in a UUID Workspace", () => {
    const paths = systemDashboardPaths({
      systemId: "payments/api",
      workspaceId: "workspace/north",
      workspaceName: undefined,
    });

    expect(paths.environmentsPath).toBe(
      "/workspaces/workspace%2Fnorth/systems/payments%2Fapi/environments",
    );
    expect(paths.flowPath("flow/1")).toBe(
      "/workspaces/workspace%2Fnorth/systems/payments%2Fapi/flows/flow%2F1",
    );
    expect(paths.reportsPath).toBe(
      "/workspaces/workspace%2Fnorth/systems/payments%2Fapi/reports",
    );
    expect(paths.runPath("run?1")).toBe(
      "/workspaces/workspace%2Fnorth/systems/payments%2Fapi/runs/run%3F1",
    );
    expect(paths.missNewPath).toBe(
      "/workspaces/workspace%2Fnorth/systems/payments%2Fapi/misses/new",
    );
    expect(paths.settingsPath).toBe(
      "/workspaces/workspace%2Fnorth/systems/payments%2Fapi/settings",
    );
  });
});
