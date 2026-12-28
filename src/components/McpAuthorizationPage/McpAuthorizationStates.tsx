import { useTranslation } from "../../i18n";
import { MCP_AUTHORIZATION_COPY } from "./copy/mcp-authorization-copy";
import { APP_PATHS } from "../../app/paths";
import { McpAuthorizationFrame } from "./McpAuthorizationFrame";

/** C3: the approval link outlived its time limit. Nothing was shared. */
export function McpRequestExpired() {
  const { locale } = useTranslation();
  const copy = MCP_AUTHORIZATION_COPY[locale];
  return (
    <McpAuthorizationFrame>
      <p className="mcp-authorization-status" role="alert">
        {copy.expiredStatus}
      </p>
      <h1>{copy.expiredTitle}</h1>
      <p className="mcp-authorization-body">{copy.expiredDescription}</p>
      <a className="mcp-authorization-action" href={APP_PATHS.home}>
        {copy.expiredAction}
      </a>
    </McpAuthorizationFrame>
  );
}

/** The page shown when the approval token is missing or invalid (C4). */
export function McpInvalidRequest() {
  const { locale } = useTranslation();
  const copy = MCP_AUTHORIZATION_COPY[locale];
  return (
    <McpAuthorizationFrame>
      <p className="mcp-authorization-status" role="alert">
        {copy.invalidStatus}
      </p>
      <h1>{copy.invalidTitle}</h1>
      <p className="mcp-authorization-body">{copy.invalidDescription}</p>
    </McpAuthorizationFrame>
  );
}

/** C5: an agent gets access to one workspace, so the person creates one first. */
export function McpNoWorkspace({ userId }: { userId?: string }) {
  const { locale } = useTranslation();
  const copy = MCP_AUTHORIZATION_COPY[locale];
  return (
    <McpAuthorizationFrame>
      <p className="mcp-authorization-status mcp-authorization-status-warning">
        {copy.noWorkspaceStatus}
      </p>
      <h1>{copy.noWorkspaceTitle}</h1>
      <p className="mcp-authorization-body">{copy.noWorkspaceDescription}</p>
      {userId ? (
        <a
          className="mcp-authorization-action"
          href={APP_PATHS.newWorkspace(userId)}
        >
          {copy.noWorkspaceAction}
        </a>
      ) : null}
    </McpAuthorizationFrame>
  );
}
