import { describe, expect, it } from "vitest";
import { workspaceSystemRouteMatch } from "./system-route-match";

describe("workspaceSystemRouteMatch", () => {
  it("matches the exact workspace system overview route", () => {
    expect(
      workspaceSystemRouteMatch(
        "/workspace/my-workspace/systems/a465e540-f2ea-ed65-bae7-21040ece53f0",
      )?.params,
    ).toMatchObject({
      workspaceName: "my-workspace",
      systemId: "a465e540-f2ea-ed65-bae7-21040ece53f0",
    });
  });

  it("matches nested workspace system routes", () => {
    expect(
      workspaceSystemRouteMatch(
        "/workspace/my-workspace/systems/a465e540-f2ea-ed65-bae7-21040ece53f0/environments",
      )?.params,
    ).toMatchObject({
      workspaceName: "my-workspace",
      systemId: "a465e540-f2ea-ed65-bae7-21040ece53f0",
    });
  });
});
