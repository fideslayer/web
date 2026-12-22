import { lazy, Suspense, useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { workspaceApi } from "../api-modules/apiWorkspace";
import { useWorkspacesQuery } from "../app/queries/workspaces/useWorkspacesQuery";
import { AuthLoadingScreen } from "../auth/route-guards/AuthRouteScreens";
import { useAuthSession } from "../auth/session/auth-session-context";
import {
  readAuthorizationRequest,
  readRequestExpired,
} from "../auth/mcp-authorization/mcp-authorization-request";
import type {
  WorkspaceScope,
  WorkspaceStatus,
} from "../components/McpAuthorizationPage/McpAuthorizationPage";
import { ClientProviders } from "./ClientProviders";

// Loaded on demand, so the approval screen and its copy stay out of the shared bundle.
const LazyMcpAuthorizationPage = lazy(async () => {
  const module =
    await import("../components/McpAuthorizationPage/McpAuthorizationPage");
  return { default: module.McpAuthorizationPage };
});

export default function McpAuthorizationRoute() {
  return (
    <ClientProviders>
      <McpAuthorizationGate />
    </ClientProviders>
  );
}

/** Signed-in person only: loads their workspaces and each workspace's systems, then shows the approval page. */
function McpAuthorizationGate() {
  const request = useMemo(readAuthorizationRequest, []);
  const expired = useMemo(readRequestExpired, []);
  const session = useAuthSession();
  const workspaces = useWorkspacesQuery();
  const list = workspaces.data ?? [];
  const systems = useQueries({
    queries: list.map((workspace) => ({
      queryKey: ["mcp-authorization-systems", workspace.id],
      queryFn: () => workspaceApi.listSystems(workspace.id),
    })),
  });
  const scopes: WorkspaceScope[] = list.map((workspace, index) => ({
    id: workspace.id,
    name: workspace.name,
    systems: (systems[index]?.data ?? []).map((system) => system.name),
  }));
  const status: WorkspaceStatus = workspaces.isError
    ? "error"
    : !workspaces.data
      ? "pending"
      : workspaces.data.length === 0
        ? "none"
        : "ready";
  return (
    <Suspense fallback={<AuthLoadingScreen />}>
      <LazyMcpAuthorizationPage
        email={session?.email}
        onRetry={() => void workspaces.refetch()}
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
