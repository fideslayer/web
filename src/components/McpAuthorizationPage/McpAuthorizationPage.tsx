import { useState } from "react";
import { useTranslation } from "../../i18n";
import { MCP_AUTHORIZATION_COPY } from "./mcp-authorization-copy";
import { McpAuthorizationFrame } from "./McpAuthorizationFrame";
import { McpInvalidRequest, McpNoWorkspace } from "./McpAuthorizationStates";
import {
  describeRedirectTarget,
  gatewayOrigin,
  sendDecision,
  type AccessPreset,
  type AuthorizationRequest,
} from "../../auth/mcp-authorization-request";
import "./mcp-authorization-page.css";
import "./mcp-authorization-controls.css";

export type WorkspaceStatus = "pending" | "error" | "none" | "ready";

type McpAuthorizationPageProps = {
  request: AuthorizationRequest | null;
  workspaces: WorkspaceStatus;
  userId?: string;
  onRetry?: () => void;
};

export function McpAuthorizationPage({
  request,
  workspaces,
  userId,
  onRetry,
}: McpAuthorizationPageProps) {
  const { locale } = useTranslation();
  const copy = MCP_AUTHORIZATION_COPY[locale];
  // Limited is the default: the person opts in to Same as you.
  const [preset, setPreset] = useState<AccessPreset>("limited");

  if (!request) return <McpInvalidRequest />;
  if (workspaces === "none") return <McpNoWorkspace userId={userId} />;
  if (workspaces === "pending") return <McpWorkspacesLoading />;
  if (workspaces === "error") return <McpWorkspacesError onRetry={onRetry} />;

  const client = request.clientName;
  const title = client
    ? copy.allowTitleNamed.replace("{client}", client)
    : copy.allowTitle;
  const footerNote = client
    ? copy.footerNoteNamed.replace("{client}", client)
    : copy.footerNote;

  return (
    <McpAuthorizationFrame>
      <p className="mcp-authorization-eyebrow">{copy.limitedRecommended}</p>
      <h1 id="mcp-authorization-title">{title}</h1>
      <div className="mcp-authorization-columns">
        <section className="mcp-authorization-column">
          <h2 className="mcp-authorization-section-label">
            {copy.accessGoesTo}
          </h2>
          <p className="mcp-authorization-fact">
            {describeRedirectTarget(request.redirectUri)}
          </p>
          <p className="mcp-authorization-note">{copy.accessGoesToNote}</p>
        </section>
        <section className="mcp-authorization-column">
          <h2 className="mcp-authorization-section-label">
            {copy.presetsLabel}
          </h2>
          <button
            aria-pressed={preset === "limited"}
            className="mcp-authorization-preset"
            onClick={() => setPreset("limited")}
            type="button"
          >
            <span className="mcp-authorization-preset-title">
              {copy.presetLimited}
            </span>
            <span className="mcp-authorization-note">
              {copy.presetLimitedDescription}
            </span>
          </button>
          <button
            aria-pressed={preset === "same_as_you"}
            className="mcp-authorization-preset"
            onClick={() => setPreset("same_as_you")}
            type="button"
          >
            <span className="mcp-authorization-preset-title">
              {copy.presetSameAsYou}
            </span>
            <span className="mcp-authorization-note">
              {copy.presetSameAsYouDescription}
            </span>
            {preset === "same_as_you" ? (
              <span className="mcp-authorization-risk">
                {copy.sameAsYouRisk}
              </span>
            ) : null}
          </button>
        </section>
      </div>
      <footer className="mcp-authorization-footer">
        <p className="mcp-authorization-note">{footerNote}</p>
        <button
          className="mcp-authorization-deny"
          onClick={() => sendDecision(request, "deny", preset)}
          type="button"
        >
          {copy.deny}
        </button>
        <button
          className="mcp-authorization-allow"
          disabled={gatewayOrigin() === null}
          onClick={() => sendDecision(request, "approve", preset)}
          type="button"
        >
          {copy.allow}
        </button>
      </footer>
    </McpAuthorizationFrame>
  );
}

function McpWorkspacesLoading() {
  const { locale } = useTranslation();
  const copy = MCP_AUTHORIZATION_COPY[locale];
  return (
    <McpAuthorizationFrame>
      <p className="mcp-authorization-body">{copy.workspacesLoading}</p>
    </McpAuthorizationFrame>
  );
}

function McpWorkspacesError({ onRetry }: { onRetry?: () => void }) {
  const { locale } = useTranslation();
  const copy = MCP_AUTHORIZATION_COPY[locale];
  return (
    <McpAuthorizationFrame>
      <p className="mcp-authorization-status" role="alert">
        {copy.workspacesError}
      </p>
      <button
        className="mcp-authorization-link"
        onClick={onRetry}
        type="button"
      >
        {copy.workspacesRetry}
      </button>
    </McpAuthorizationFrame>
  );
}
