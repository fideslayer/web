import { useAuth0 } from "@auth0/auth0-react";
import { lazy, Suspense, useCallback, useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "../app/router";
import { api, setAccessTokenProvider } from "../api";
import { setRegistryAccessTokenProvider } from "../generated/registry-client";
import { useTranslation } from "../i18n";
import { AuthSessionProvider } from "./auth-session-context";
import { AuthScreen } from "./AuthScreen";
import { UniversalEmailSignIn } from "./UniversalEmailSignIn";
import { useRefreshingAccessToken } from "./use-refreshing-access-token";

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
  const { error: tokenError, token: agentToken } = useRefreshingAccessToken(
    isAuthenticated,
    getAccessTokenSilently,
  );

  useEffect(() => {
    if (!isAuthenticated) {
      setAccessTokenProvider(null);
      setRegistryAccessTokenProvider(null);
      return;
    }

    const provider = async () => getAccessTokenSilently();
    setAccessTokenProvider(provider);
    setRegistryAccessTokenProvider(provider);
  }, [getAccessTokenSilently, isAuthenticated]);

  const handleSignOut = useCallback(() => {
    setAccessTokenProvider(null);
    setRegistryAccessTokenProvider(null);
    void logout({ logoutParams: { returnTo: globalThis.location.origin } });
  }, [logout]);

  const handleDeleteAccount = useCallback(async () => {
    await api.deleteAccount();
    setAccessTokenProvider(null);
    setRegistryAccessTokenProvider(null);
    await logout({ logoutParams: { returnTo: globalThis.location.origin } });
  }, [logout]);
  if (isLoading) {
    return (
      <AuthScreen
        title={t("app.auth.checkingSession.title")}
        detail={t("app.auth.checkingSession.detail")}
      />
    );
  }
  if (error) {
    return (
      <AuthScreen title={t("app.auth.error.title")} detail={error.message} />
    );
  }
  if (tokenError) {
    return (
      <AuthScreen
        title={t("app.auth.error.title")}
        detail={tokenError.message}
      />
    );
  }
  if (!isAuthenticated) {
    return <UniversalEmailSignIn loginWithRedirect={loginWithRedirect} />;
  }
  if (!agentToken) {
    return (
      <AuthScreen
        title={t("app.auth.checkingSession.title")}
        detail={t("app.auth.checkingSession.detail")}
      />
    );
  }

  return (
    <AuthSessionProvider
      email={user?.email ?? user?.name ?? "Signed in"}
      onDeleteAccount={handleDeleteAccount}
      onSignOut={handleSignOut}
    >
      <Suspense
        fallback={
          <AuthScreen
            title={t("app.auth.checkingSession.title")}
            detail={t("app.auth.checkingSession.detail")}
          />
        }
      >
        <LazyAgentRuntimeProvider token={agentToken}>
          <RouterProvider router={router} />
        </LazyAgentRuntimeProvider>
      </Suspense>
    </AuthSessionProvider>
  );
}
