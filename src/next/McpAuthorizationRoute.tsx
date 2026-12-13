import { lazy, Suspense, useMemo } from "react";
import { useWorkspacesQuery } from "../app/queries/workspaces/useWorkspacesQuery";
import { AuthLoadingScreen } from "../auth/AuthRouteScreens";
import { useAuthSession } from "../auth/auth-session-context";
import { readAuthorizationRequest } from "../auth/mcp-authorization-request";
import type { WorkspaceStatus } from "../components/McpAuthorizationPage/McpAuthorizationPage";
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

/** Signed-in person only: loads their workspaces, then shows the approval page. */
function McpAuthorizationGate() {
  const request = useMemo(readAuthorizationRequest, []);
  const session = useAuthSession();
  const workspaces = useWorkspacesQuery();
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
        onRetry={() => void workspaces.refetch()}
        request={request}
        userId={session?.userId}
        workspaces={status}
      />
    </Suspense>
  );
}
