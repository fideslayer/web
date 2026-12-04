import { describe, expect, it } from "vitest";
import { workspaceReportScope } from "./workspace-report-scope";

const workspaces = [
  { id: "workspace-north", name: "North Star" },
  { id: "workspace-south", name: "South" },
];

describe("workspaceReportScope", () => {
  it("uses the explicit UUID Workspace route ahead of a stale selection", () => {
    expect(
      workspaceReportScope({
        routeWorkspaceId: "workspace-north",
        selectedWorkspaceId: "workspace-south",
        workspaces,
      }),
    ).toEqual({
      workspaceId: "workspace-north",
      workspaceName: "",
    });
  });

  it("resolves a workspace-name route when no UUID route is present", () => {
    expect(
      workspaceReportScope({
        selectedWorkspaceId: "workspace-south",
        workspaceName: "north-star",
        workspaces,
      }),
    ).toEqual({
      workspaceId: "workspace-north",
      workspaceName: "north-star",
    });
  });
});
