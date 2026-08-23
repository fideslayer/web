import { useAuth0 } from "@auth0/auth0-react";
import { lazy, Suspense, useCallback, useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "../app/router";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { selectAgentReconnectRequestId } from "../features/agent/agent-selectors";
import { agentDisconnected } from "../features/agent/agent-slice";
import { selectAuthRequiresSignIn } from "../features/auth/auth-selectors";
import {
  authRuntimeReset,
  authSignInRequired,
} from "../features/auth/auth-slice";
import { queryClient } from "../app/queryClient";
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
import { clearAuth0TokenFailureSuppression } from "./auth0-token-diagnostics";
import {
  auth0AuthorizationScope,
  auth0Config,
  auth0RedirectUri,
} from "./authConfig";
import { WorkspaceContextProvider } from "./workspace-context";
import { useRefreshingAccessToken } from "./use-refreshing-access-token";
import { useApiTokenProvider } from "./use-api-token-provider";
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
  const dispatch = useAppDispatch();
  const reconnectRequestId = useAppSelector(selectAgentReconnectRequestId);
  const requiresSignIn = useAppSelector(selectAuthRequiresSignIn);
  const isAuthCallback = isAuthCallbackPath();
  const signInReturnTo = `${globalThis.location.pathname}${globalThis.location.search}${globalThis.location.hash}`;
  const { error: agentTokenError, token: agentToken } =
    useRefreshingAccessToken(
      isAuthenticated,
      getAccessTokenSilently,
      auth0Config?.agentMcpAudience,
      "fideslayer:read",
    );
  const { error: apiTokenError, isReady: isApiTokenProviderReady } =
    useApiTokenProvider(isAuthenticated, getAccessTokenSilently);

  useEffect(() => {
    if (!reconnectRequestId) return;
    clearAuth0TokenFailureSuppression();
    void loginWithRedirect({
      appState: { returnTo: signInReturnTo },
      authorizationParams: {
        audience: auth0Config?.agentMcpAudience,
        redirect_uri: auth0RedirectUri,
        scope: `${auth0AuthorizationScope} fideslayer:read`,
      },
    });
  }, [loginWithRedirect, reconnectRequestId, signInReturnTo]);

  const handleAuthReset = useCallback(() => {
    dispatch(agentDisconnected());
    dispatch(authRuntimeReset());
    setAccessTokenProvider(null);
    setAuthServiceAccessTokenProvider(null);
    setRegistryAccessTokenProvider(null);
    queryClient.clear();
    clearAuth0TokenFailureSuppression();
    void logout({ logoutParams: { returnTo: globalThis.location.origin } });
  }, [dispatch, logout]);

  const handleSignOut = handleAuthReset;
  const handleWorkspaceUnauthorized = useCallback(() => {
    setAccessTokenProvider(null);
    setAuthServiceAccessTokenProvider(null);
    setRegistryAccessTokenProvider(null);
    queryClient.clear();
    dispatch(authSignInRequired());
  }, [dispatch]);

  const handleDeleteAccount = useCallback(async () => {
    await deleteAccount.mutateAsync();
    dispatch(authRuntimeReset());
    setAccessTokenProvider(null);
    setAuthServiceAccessTokenProvider(null);
    setRegistryAccessTokenProvider(null);
    await logout({ logoutParams: { returnTo: globalThis.location.origin } });
  }, [deleteAccount, dispatch, logout]);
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
      <AuthScreen title={t("app.auth.error.title")} detail={error.message}>
        <button onClick={handleAuthReset} type="button">
          {t("app.auth.signOut")}
        </button>
      </AuthScreen>
    );
  }
  if (!isAuthenticated || requiresSignIn) {
    return (
      <UniversalEmailSignIn
        loginWithRedirect={loginWithRedirect}
        returnTo={signInReturnTo}
      />
    );
  }
  if (apiTokenError) {
    return (
      <AuthScreen title={t("app.auth.error.title")} detail={apiTokenError}>
        <button onClick={handleAuthReset} type="button">
          {t("app.auth.signOut")}
        </button>
      </AuthScreen>
    );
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
    <WorkspaceContextProvider onUnauthorized={handleWorkspaceUnauthorized}>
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
          <LazyAgentRuntimeProvider
            token={agentToken}
            tokenError={agentTokenError}
          >
            <RouterProvider router={router} />
          </LazyAgentRuntimeProvider>
        </Suspense>
      </AuthSessionProvider>
    </WorkspaceContextProvider>
  );
}
