import { useState } from "react";
import {
  describeRedirectTarget,
  type AuthorizationRequest,
} from "../../../auth/mcp-authorization/mcp-authorization-request";
import { useTranslation } from "../../../i18n";
import { MCP_AUTHORIZATION_COPY } from "../copy/mcp-authorization-copy";
import { McpAuthorizationWorkspaces } from "./McpAuthorizationWorkspaces";
import type { WorkspaceScope } from "../McpAuthorizationPage";

// Left column: the app, where access goes, the signed-in person, and the workspaces.
export function McpAuthorizationWho({
  email,
  onSignOut,
  request,
  scopes,
}: {
  email?: string;
  onSignOut?: () => void;
  request: AuthorizationRequest;
  scopes: WorkspaceScope[];
}) {
  const { locale } = useTranslation();
  const copy = MCP_AUTHORIZATION_COPY[locale];
  const target = describeRedirectTarget(request.redirectUri);
  const loopback = /^(localhost|127\.0\.0\.1|\[::1\])(:|$)/.test(target);
  const accessTarget = loopback
    ? copy.accessThisComputer.replace("{target}", target)
    : target;
  return (
    <div className="mcp-authorization-who">
      <div className="mcp-authorization-block">
        <p className="mcp-authorization-label">{copy.appLabel}</p>
        <p className="mcp-authorization-fact">
          {request.clientName ?? copy.appUnnamed}
        </p>
        <p className="mcp-authorization-note">{copy.appNameNote}</p>
      </div>
      <div className="mcp-authorization-block">
        <p className="mcp-authorization-label">{copy.accessGoesTo}</p>
        <p className="mcp-authorization-fact">{accessTarget}</p>
        <p className="mcp-authorization-note">{copy.accessGoesToNote}</p>
      </div>
      <div className="mcp-authorization-block">
        <p className="mcp-authorization-label">{copy.signedInAs}</p>
        <p className="mcp-authorization-fact">{email}</p>
        {onSignOut ? (
          <button
            className="mcp-authorization-link"
            onClick={onSignOut}
            type="button"
          >
            {copy.notYouSignOut}
          </button>
        ) : null}
      </div>
      <WorkspacesBlock scopes={scopes} />
    </div>
  );
}

function WorkspacesBlock({ scopes }: { scopes: WorkspaceScope[] }) {
  const { locale } = useTranslation();
  const copy = MCP_AUTHORIZATION_COPY[locale];
  const [removed, setRemoved] = useState<string[]>([]);
  const [picks, setPicks] = useState<Record<string, string[]>>({});
  return (
    <div className="mcp-authorization-block">
      <p className="mcp-authorization-label">{copy.workspacesLabel}</p>
      <McpAuthorizationWorkspaces
        onPick={(id, value) =>
          setPicks((current) => ({ ...current, [id]: value }))
        }
        onRemove={(id) => setRemoved((current) => [...current, id])}
        picks={picks}
        scopes={scopes.filter((scope) => !removed.includes(scope.id))}
      />
    </div>
  );
}
