import { describe, expect, it } from "vitest";
import { mcpWorkspaceScopes } from "./mcp-workspace-scopes";

describe("mcpWorkspaceScopes", () => {
  it("lists each system under its own workspace", () => {
    const scopes = mcpWorkspaceScopes(
      [
        { id: "a", name: "Alpha" },
        { id: "b", name: "Beta" },
      ],
      [
        { id: "1", name: "Checkout", workspace_id: "a" },
        { id: "2", name: "Billing", workspace_id: "a" },
        { id: "3", name: "Orphan", workspace_id: "gone" },
      ],
    );
    expect(scopes).toEqual([
      { id: "a", name: "Alpha", systems: ["Checkout", "Billing"] },
      { id: "b", name: "Beta", systems: [] },
    ]);
  });
});
