import { lazy, Suspense, type ReactNode } from "react";
import { AuthSessionProvider } from "./auth-session-context";
import { AuthScreen } from "./AuthScreen";
import { WorkspaceContextProvider } from "./workspace-context";
import { useTranslation } from "../i18n";

const LazyAgentRuntimeProvider = lazy(async () => {
  const module = await import("../agent/AgentRuntimeProvider");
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
  const { t } = useTranslation();

  return (
    <WorkspaceContextProvider onUnauthorized={onUnauthorized}>
      <AuthSessionProvider
        email={email}
        userId={userId}
        onDeleteAccount={onDeleteAccount}
        onSignOut={onSignOut}
      >
        <Suspense
          fallback={
            <AuthScreen
              title={t("app.auth.checkingSession.title")}
              detail={t("app.auth.checkingSession.detail")}
            />
          }
        >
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
