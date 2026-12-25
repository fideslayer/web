import type { WorkspaceScope } from "../../components/McpAuthorizationPage/McpAuthorizationPage";
import type { SystemRecord } from "../../system-records/systems";

/** Puts each visible system under its workspace, for the approval page. */
export function mcpWorkspaceScopes(
  workspaces: { id: string; name: string }[],
  systems: SystemRecord[],
): WorkspaceScope[] {
  return workspaces.map(({ id, name }) => ({
    id,
    name,
    systems: systems
      .filter((system) => system.workspace_id === id)
      .map((system) => system.name),
  }));
}
