import { useTranslation } from "../../../i18n";
import { WorkspaceScopeRow } from "../../WorkspaceScopeRow/WorkspaceScopeRow";
import { MCP_AUTHORIZATION_COPY } from "../copy/mcp-authorization-copy";
import type { WorkspaceScope } from "../McpAuthorizationPage";

// One systems picker per workspace. The picks stay on this page: the gateway takes no per-workspace grant yet.
export function McpAuthorizationWorkspaces({
  onPick,
  onRemove,
  picks,
  scopes,
}: {
  onPick: (id: string, value: string[]) => void;
  onRemove: (id: string) => void;
  picks: Record<string, string[]>;
  scopes: WorkspaceScope[];
}) {
  const { locale } = useTranslation();
  const copy = MCP_AUTHORIZATION_COPY[locale];
  return (
    <div className="mcp-authorization-workspaces">
      {scopes.map((scope) => (
        <WorkspaceScopeRow
          key={scope.id}
          onChange={(value) => onPick(scope.id, value)}
          onRemove={() => onRemove(scope.id)}
          removeLabel={copy.removeWorkspace}
          systems={[copy.allSystems, ...scope.systems]}
          value={picks[scope.id] ?? [copy.allSystems]}
          workspace={copy.systemsLabel
            .replace("{workspace}", scope.name)
            .toUpperCase()}
        />
      ))}
      <button
        aria-describedby="mcp-authorization-add-note"
        className="mcp-authorization-link"
        disabled
        type="button"
      >
        {copy.addWorkspace}
      </button>
      <p className="mcp-authorization-note" id="mcp-authorization-add-note">
        {copy.addWorkspaceUnavailable}
      </p>
    </div>
  );
}
