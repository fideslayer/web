import { lazy, Suspense, type ReactNode } from "react";
import { setAccessTokenProvider } from "../../api";
import { WorkspaceContextProvider } from "../workspace-context";

const LazyAgentRuntimeProvider = lazy(async () => {
  const module = await import("../../agent/AgentRuntimeProvider");
  return { default: module.AgentRuntimeProvider };
});

export function DevelopmentAuthBypass({ children }: { children: ReactNode }) {
  setAccessTokenProvider(null);

  return (
    <Suspense fallback={null}>
      <WorkspaceContextProvider fallbackWorkspaceIds={["development"]}>
        <LazyAgentRuntimeProvider token="dev-ui-token" tokenError={null}>
          {children}
        </LazyAgentRuntimeProvider>
      </WorkspaceContextProvider>
    </Suspense>
  );
}
