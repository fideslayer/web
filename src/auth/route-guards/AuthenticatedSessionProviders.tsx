import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { AuthLoadingScreen } from "./AuthRouteScreens";
import { AuthSessionProvider } from "../session/auth-session-context";
import { WorkspaceContextProvider } from "../workspace-context";
import { resumeProductAnalyticsRecording } from "../../product-analytics/product-analytics";

const LazyAgentRuntimeProvider = lazy(async () => {
  const module = await import("../../agent/AgentRuntimeProvider");
  return { default: module.AgentRuntimeProvider };
});

type AuthenticatedSessionProvidersProps = {
  agentToken: string | null;
  agentTokenError: Error | null;
  children: ReactNode;
  email: string;
  onDeleteAccount: () => Promise<void>;
  onSignOut: () => void;
  onUnauthorized: () => void;
  userId: string;
};

export function AuthenticatedSessionProviders({
  agentToken,
  agentTokenError,
  children,
  email,
  onDeleteAccount,
  onSignOut,
  onUnauthorized,
  userId,
}: AuthenticatedSessionProvidersProps) {
  // Mounts only after Auth0 settles, so the callback has already cleared the URL.
  useEffect(() => resumeProductAnalyticsRecording(), []);

  return (
    <WorkspaceContextProvider onUnauthorized={onUnauthorized}>
      <AuthSessionProvider
        email={email}
        userId={userId}
        onDeleteAccount={onDeleteAccount}
        onSignOut={onSignOut}
      >
        <Suspense fallback={<AuthLoadingScreen />}>
          <LazyAgentRuntimeProvider
            token={agentToken}
            tokenError={agentTokenError}
          >
            {children}
          </LazyAgentRuntimeProvider>
        </Suspense>
      </AuthSessionProvider>
    </WorkspaceContextProvider>
  );
}
