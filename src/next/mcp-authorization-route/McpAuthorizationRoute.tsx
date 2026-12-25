import { lazy, Suspense, useMemo } from "react";
import { useVisibleSystemsQuery } from "../../app/queries/workspaceData";
import { useWorkspacesQuery } from "../../app/queries/workspaces/useWorkspacesQuery";
import { AuthLoadingScreen } from "../../auth/route-guards/AuthRouteScreens";
import { useAuthSession } from "../../auth/session/auth-session-context";
import {
  readAuthorizationRequest,
  readRequestExpired,
} from "../../auth/mcp-authorization/mcp-authorization-request";
import type { WorkspaceStatus } from "../../components/McpAuthorizationPage/McpAuthorizationPage";
import { ClientProviders } from "../ClientProviders";
import { mcpWorkspaceScopes } from "./mcp-workspace-scopes";

// Loaded on demand, so the approval screen and its copy stay out of the shared bundle.
const LazyMcpAuthorizationPage = lazy(async () => {
  const module =
    await import("../../components/McpAuthorizationPage/McpAuthorizationPage");
  return { default: module.McpAuthorizationPage };
});

export default function McpAuthorizationRoute() {
  return (
    <ClientProviders>
      <McpAuthorizationGate />
    </ClientProviders>
  );
}

/** Signed-in person only: loads their workspaces and visible systems, then shows the approval page. */
function McpAuthorizationGate() {
  const request = useMemo(readAuthorizationRequest, []);
  const expired = useMemo(readRequestExpired, []);
  const session = useAuthSession();
  const workspaces = useWorkspacesQuery();
  const list = workspaces.data ?? [];
  const systems = useVisibleSystemsQuery();
  const scopes = mcpWorkspaceScopes(list, systems.data ?? []);
  const failed = workspaces.isError || systems.isError;
  const status: WorkspaceStatus = failed
    ? "error"
    : !workspaces.data || systems.isPending
      ? "pending"
      : workspaces.data.length === 0
        ? "none"
        : "ready";
  return (
    <Suspense fallback={<AuthLoadingScreen />}>
      <LazyMcpAuthorizationPage
        email={session?.email}
        onRetry={() => {
          for (const q of [workspaces, systems])
            if (q.isError) void q.refetch();
        }}
        onSignOut={session?.onSignOut}
        request={request}
        requestExpired={expired}
        userId={session?.userId}
        workspaceScopes={scopes}
        workspaces={status}
      />
    </Suspense>
  );
}
