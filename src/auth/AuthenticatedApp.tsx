import { useAuth0 } from "@auth0/auth0-react";
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "../app/router";
import { api, setAccessTokenProvider } from "../api";
import { useTranslation } from "../i18n";
import { AuthSessionProvider } from "./auth-session-context";
import { AuthScreen } from "./AuthScreen";
import { UniversalEmailSignIn } from "./UniversalEmailSignIn";

const LazyAgentRuntimeProvider = lazy(async () => {
  const module = await import("../agent/AgentRuntimeProvider");
  return { default: module.AgentRuntimeProvider };
});

export function AuthenticatedApp() {
  const { t } = useTranslation();
  const {
    error,
    getAccessTokenSilently,
    isAuthenticated,
    isLoading,
    loginWithRedirect,
    logout,
    user,
  } = useAuth0();
  const [agentToken, setAgentToken] = useState<string | null>(null);

  const handleSignOut = useCallback(() => {
    setAccessTokenProvider(null);
    setAgentToken(null);
    void logout({ logoutParams: { returnTo: globalThis.location.origin } });
  }, [logout]);

  const handleDeleteAccount = useCallback(async () => {
    await api.deleteAccount();
    setAccessTokenProvider(null);
    setAgentToken(null);
    await logout({ logoutParams: { returnTo: globalThis.location.origin } });
  }, [logout]);

  useEffect(() => {
    let cancelled = false;
    if (isAuthenticated) {
      const syncToken = async () => {
        const token = await getAccessTokenSilently();
        if (cancelled) return;
        setAgentToken(token);
        setAccessTokenProvider(async () => {
          const freshToken = await getAccessTokenSilently();
          return freshToken;
        });
      };
      void syncToken();
    } else {
      setAgentToken(null);
      setAccessTokenProvider(null);
    }

    return () => {
      cancelled = true;
      setAgentToken(null);
      setAccessTokenProvider(null);
    };
  }, [getAccessTokenSilently, isAuthenticated]);

  if (isLoading) {
    return <AuthScreen title={t("app.auth.checkingSession.title")} detail={t("app.auth.checkingSession.detail")} />;
  }
  if (error) {
    return <AuthScreen title={t("app.auth.error.title")} detail={error.message} />;
  }
  if (!isAuthenticated) {
    return <UniversalEmailSignIn loginWithRedirect={loginWithRedirect} />;
  }

  return (
    <AuthSessionProvider
      email={user?.email ?? user?.name ?? "Signed in"}
      onDeleteAccount={handleDeleteAccount}
      onSignOut={handleSignOut}
    >
      <Suspense fallback={<AuthScreen title={t("app.auth.checkingSession.title")} detail={t("app.auth.checkingSession.detail")} />}>
        <LazyAgentRuntimeProvider token={agentToken}>
          <RouterProvider router={router} />
        </LazyAgentRuntimeProvider>
      </Suspense>
    </AuthSessionProvider>
  );
}
