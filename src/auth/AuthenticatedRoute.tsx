import { useAuth0 } from "@auth0/auth0-react";
import { useCallback, useEffect, type ReactNode } from "react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { queryClient } from "../app/queryClient";
import { useDeleteAccountMutation } from "../app/queries/account";
import { setAccessTokenProvider } from "../api";
import { selectAgentReconnectRequestId } from "../features/agent/agent-selectors";
import { agentDisconnected } from "../features/agent/agent-slice";
import { selectAuthRequiresSignIn } from "../features/auth/auth-selectors";
import {
  authRuntimeReset,
  authSignInRequired,
} from "../features/auth/auth-slice";
import { setAuthServiceAccessTokenProvider } from "../generated/auth-service-client";
import { setRegistryAccessTokenProvider } from "../generated/registry-client";
import { useTranslation } from "../i18n";
import { AuthErrorScreen, AuthLoadingScreen } from "./AuthRouteScreens";
import { AuthenticatedSessionProviders } from "./AuthenticatedSessionProviders";
import { UniversalEmailSignIn } from "./UniversalEmailSignIn";
import { clearAuth0TokenFailureSuppression } from "./auth0-token-diagnostics";
import {
  auth0AuthorizationScope,
  auth0Config,
  auth0RedirectUri,
  devAuthBypassEnabled,
} from "./authConfig";
import { DevelopmentAuthBypass } from "./DevelopmentAuthBypass";
import { AuthCallbackStatus } from "./callback/AuthCallbackStatus";
import { isAuthCallbackPath } from "./callback/auth-callback-path";
import { useApiTokenProvider } from "./use-api-token-provider";
import { useRefreshingAccessToken } from "./use-refreshing-access-token";

export function AuthenticatedRoute({
  children,
  allowDevAuthBypass = false,
}: {
  children: ReactNode;
  allowDevAuthBypass?: boolean;
}) {
  if (allowDevAuthBypass && devAuthBypassEnabled) {
    return <DevelopmentAuthBypass>{children}</DevelopmentAuthBypass>;
  }

  return <AuthenticatedRouteWithAuth0>{children}</AuthenticatedRouteWithAuth0>;
}

function AuthenticatedRouteWithAuth0({ children }: { children: ReactNode }) {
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

  const clearSession = useCallback(() => {
    dispatch(agentDisconnected());
    dispatch(authRuntimeReset());
    setAccessTokenProvider(null);
    setAuthServiceAccessTokenProvider(null);
    setRegistryAccessTokenProvider(null);
    queryClient.clear();
    clearAuth0TokenFailureSuppression();
  }, [dispatch]);
  const handleAuthReset = useCallback(() => {
    clearSession();
    void logout({ logoutParams: { returnTo: globalThis.location.origin } });
  }, [clearSession, logout]);
  const handleWorkspaceUnauthorized = useCallback(() => {
    setAccessTokenProvider(null);
    setAuthServiceAccessTokenProvider(null);
    setRegistryAccessTokenProvider(null);
    queryClient.clear();
    dispatch(authSignInRequired());
  }, [dispatch]);
  const handleDeleteAccount = useCallback(async () => {
    await deleteAccount.mutateAsync();
    clearSession();
    await logout({ logoutParams: { returnTo: globalThis.location.origin } });
  }, [clearSession, deleteAccount, logout]);

  if (isLoading) {
    if (isAuthCallback) return <AuthCallbackStatus />;
    return <AuthLoadingScreen />;
  }
  if (error)
    return (
      <AuthErrorScreen detail={error.message} onSignOut={handleAuthReset} />
    );
  if (!isAuthenticated || requiresSignIn) {
    return (
      <UniversalEmailSignIn
        loginWithRedirect={loginWithRedirect}
        returnTo={signInReturnTo}
      />
    );
  }
  if (apiTokenError)
    return (
      <AuthErrorScreen detail={apiTokenError} onSignOut={handleAuthReset} />
    );
  if (!isApiTokenProviderReady) return <AuthLoadingScreen />;

  const identity = user?.email ?? user?.name ?? "Signed in";
  return (
    <AuthenticatedSessionProviders
      agentToken={agentToken}
      agentTokenError={agentTokenError}
      email={identity}
      onDeleteAccount={handleDeleteAccount}
      onSignOut={handleAuthReset}
      onUnauthorized={handleWorkspaceUnauthorized}
      userId={user?.sub ?? identity}
    >
      {children}
    </AuthenticatedSessionProviders>
  );
}
