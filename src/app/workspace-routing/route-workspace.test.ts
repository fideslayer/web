import { describe, expect, it } from "vitest";
import { workspaceIdForRoute } from "./route-workspace";

const workspaces = [
  { id: "workspace-north", name: "North Star" },
  { id: "workspace-south", name: "South" },
];

describe("workspaceIdForRoute", () => {
  it("keeps the selected Workspace for an unscoped System route", () => {
    expect(
      workspaceIdForRoute({
        selectedWorkspaceId: "workspace-south",
        workspaces,
      }),
    ).toBe("workspace-south");
  });

  it("uses the Workspace encoded in a scoped System route", () => {
    expect(
      workspaceIdForRoute({
        selectedWorkspaceId: "workspace-south",
        workspaceName: "north-star",
        workspaces,
      }),
    ).toBe("workspace-north");
  });

  it("does not use a stale selected Workspace when the route is unknown", () => {
    expect(
      workspaceIdForRoute({
        selectedWorkspaceId: "workspace-south",
        workspaceName: "removed-workspace",
        workspaces,
      }),
    ).toBeNull();
  });
});
