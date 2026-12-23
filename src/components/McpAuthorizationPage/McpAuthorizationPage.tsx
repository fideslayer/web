import { useState } from "react";
import type {
  AccessPreset,
  AuthorizationRequest,
} from "../../auth/mcp-authorization/mcp-authorization-request";
import { useTranslation } from "../../i18n";
import { MCP_AUTHORIZATION_COPY } from "./copy/mcp-authorization-copy";
import { McpAuthorizationFrame } from "./McpAuthorizationFrame";
import { McpAuthorizationFooter } from "./McpAuthorizationFooter";
import { McpAuthorizationOptions } from "./sections/McpAuthorizationOptions";
import { McpAuthorizationSectionRule } from "./McpAuthorizationSectionRule";
import { McpAuthorizationWho } from "./sections/McpAuthorizationWho";
import {
  McpInvalidRequest,
  McpNoWorkspace,
  McpRequestExpired,
} from "./McpAuthorizationStates";
import "./styles/mcp-authorization-page.css";
import "./styles/mcp-authorization-controls.css";
import "./styles/mcp-authorization-rtl.css";
import "./styles/mcp-authorization-layout.css";

export type WorkspaceStatus = "pending" | "error" | "none" | "ready";

export type WorkspaceScope = {
  id: string;
  name: string;
  /** The names of the systems in this workspace. */
  systems: string[];
};

type McpAuthorizationPageProps = {
  request: AuthorizationRequest | null;
  /** The gateway sent the browser back with error=request_expired. */
  requestExpired?: boolean;
  workspaces: WorkspaceStatus;
  workspaceScopes?: WorkspaceScope[];
  email?: string;
  userId?: string;
  onRetry?: () => void;
  onSignOut?: () => void;
};

export function McpAuthorizationPage({
  email,
  onRetry,
  onSignOut,
  request,
  requestExpired = false,
  userId,
  workspaceScopes = [],
  workspaces,
}: McpAuthorizationPageProps) {
  const { locale } = useTranslation();
  const copy = MCP_AUTHORIZATION_COPY[locale];
  // Same as you is the approved default. The person can pick Limited.
  const [preset, setPreset] = useState<AccessPreset>("same_as_you");

  if (requestExpired) return <McpRequestExpired />;
  if (!request) return <McpInvalidRequest />;
  if (workspaces === "none") return <McpNoWorkspace userId={userId} />;
  if (workspaces === "pending") return <McpWorkspacesLoading />;
  if (workspaces === "error") return <McpWorkspacesError onRetry={onRetry} />;

  const client = request.clientName;
  const title = client
    ? copy.allowTitleNamed.replace("{client}", client)
    : copy.allowTitle;

  return (
    <McpAuthorizationFrame>
      <p className="mcp-authorization-eyebrow">{copy.limitedRecommended}</p>
      <h1 id="mcp-authorization-title">{title}</h1>
      <div className="mcp-authorization-columns">
        <section
          aria-labelledby="mcp-authorization-who"
          className="mcp-authorization-column"
        >
          <McpAuthorizationSectionRule
            id="mcp-authorization-who"
            label={copy.sectionWho}
            number="01"
          />
          <McpAuthorizationWho
            email={email}
            onSignOut={onSignOut}
            request={request}
            scopes={workspaceScopes}
          />
        </section>
        <section
          aria-labelledby="mcp-authorization-what"
          className="mcp-authorization-column"
        >
          <McpAuthorizationSectionRule
            id="mcp-authorization-what"
            label={copy.sectionWhat}
            number="02"
          />
          <McpAuthorizationOptions onPresetChange={setPreset} preset={preset} />
        </section>
      </div>
      <McpAuthorizationFooter preset={preset} request={request} />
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
