import { useAuth0 } from "@auth0/auth0-react";
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "../app/router";
import { useDeleteAccountMutation } from "../app/queries/account";
import { setAccessTokenProvider } from "../api";
import { setAuthServiceAccessTokenProvider } from "../generated/auth-service-client";
import { setRegistryAccessTokenProvider } from "../generated/registry-client";
import { useTranslation } from "../i18n";
import { AuthSessionProvider } from "./auth-session-context";
import { AuthCallbackStatus } from "./callback/AuthCallbackStatus";
import { isAuthCallbackPath } from "./callback/auth-callback-path";
import { AuthScreen } from "./AuthScreen";
import { UniversalEmailSignIn } from "./UniversalEmailSignIn";
import { accessTokenOptions } from "./access-token-options/access-token-options";
import { auth0Config } from "./authConfig";
import { WorkspaceContextProvider } from "./workspace-context";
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
  const deleteAccount = useDeleteAccountMutation();
  const isAuthCallback = isAuthCallbackPath();
  const [isApiTokenProviderReady, setIsApiTokenProviderReady] = useState(false);
  const { token: agentToken } = useRefreshingAccessToken(
    isAuthenticated,
    getAccessTokenSilently,
    auth0Config?.agentMcpAudience,
    "fideslayer:read",
  );

  useEffect(() => {
    if (!isAuthenticated) {
      setIsApiTokenProviderReady(false);
      setAccessTokenProvider(null);
      setAuthServiceAccessTokenProvider(null);
      setRegistryAccessTokenProvider(null);
      return;
    }

    const provider = async () =>
      getAccessTokenSilently(accessTokenOptions(auth0Config?.audience));
    setAccessTokenProvider(provider);
    setAuthServiceAccessTokenProvider(provider);
    setRegistryAccessTokenProvider(provider);
    setIsApiTokenProviderReady(true);
  }, [getAccessTokenSilently, isAuthenticated]);

  const getWorkspaceAccessToken = useCallback(
    async () =>
      getAccessTokenSilently(accessTokenOptions(auth0Config?.audience)),
    [getAccessTokenSilently],
  );
  const handleSignOut = useCallback(() => {
    setAccessTokenProvider(null);
    setAuthServiceAccessTokenProvider(null);
    setRegistryAccessTokenProvider(null);
    void logout({ logoutParams: { returnTo: globalThis.location.origin } });
  }, [logout]);

  const handleDeleteAccount = useCallback(async () => {
    await deleteAccount.mutateAsync();
    setAccessTokenProvider(null);
    setAuthServiceAccessTokenProvider(null);
    setRegistryAccessTokenProvider(null);
    await logout({ logoutParams: { returnTo: globalThis.location.origin } });
  }, [deleteAccount, logout]);
  if (isLoading) {
    if (isAuthCallback) return <AuthCallbackStatus />;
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
  if (!isAuthenticated) {
    return <UniversalEmailSignIn loginWithRedirect={loginWithRedirect} />;
  }
  if (!isApiTokenProviderReady) {
    return (
      <AuthScreen
        title={t("app.auth.checkingSession.title")}
        detail={t("app.auth.checkingSession.detail")}
      />
    );
  }

  return (
    <WorkspaceContextProvider getAccessToken={getWorkspaceAccessToken}>
      <AuthSessionProvider
        email={user?.email ?? user?.name ?? "Signed in"}
        userId={user?.sub ?? user?.email ?? user?.name ?? "signed-in-user"}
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
    </WorkspaceContextProvider>
  );
}
