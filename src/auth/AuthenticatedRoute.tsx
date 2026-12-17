import { useCallback, useEffect, type ReactNode } from "react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { queryClient } from "../app/queryClient";
import { useDeleteAccountMutation } from "../app/queries/account";
import { setAccessTokenProvider } from "../api";
import { selectAgentReconnectRequestId } from "../features/agent/agent-selectors";
import { selectAuthRequiresSignIn } from "../features/auth/auth-selectors";
import { authSignInRequired } from "../features/auth/auth-slice";
import { setAuthServiceAccessTokenProvider } from "../generated/auth-service-client";
import { setRegistryAccessTokenProvider } from "../generated/registry-client";
import { useTranslation } from "../i18n";
import { AuthErrorScreen, AuthLoadingScreen } from "./AuthRouteScreens";
import { AuthenticatedSessionProviders } from "./AuthenticatedSessionProviders";
import { SessionExpiredRoute } from "./SessionExpiredRoute";
import { UniversalEmailSignIn } from "./universal-email-sign-in/UniversalEmailSignIn";
import { setDiagnosticAccessTokenProvider } from "./diagnostics/auth0-diagnostic-attribution";
import { auth0Config, devAuthBypassEnabled } from "./authConfig";
import { useAuthSession } from "./session/auth-session";
import { identifyProductAnalyticsUser } from "../product-analytics";
import { DevelopmentAuthBypass } from "./DevelopmentAuthBypass";
import { AuthCallbackStatus } from "./callback/AuthCallbackStatus";
import { isAuthCallbackPath } from "./callback/auth-callback-path";
import { useApiTokenProvider } from "./use-api-token-provider";
import { useAssistantAccessToken } from "./assistant-auth/use-assistant-access-token";
import { useAssistantAuthorization } from "./assistant-auth/use-assistant-authorization";
import { useAuthSessionReset } from "./use-auth-session-reset";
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
    getAccessToken: getAccessTokenSilently,
    getIdTokenClaims,
    isAuthenticated,
    isLoading,
    login: loginWithRedirect,
    logout,
    user,
  } = useAuthSession();
  const deleteAccount = useDeleteAccountMutation();
  const dispatch = useAppDispatch();
  useEffect(() => {
    if (isAuthenticated && user?.sub)
      identifyProductAnalyticsUser(user.sub, user.email);
  }, [isAuthenticated, user?.sub, user?.email]);
  const reconnectRequestId = useAppSelector(selectAgentReconnectRequestId);
  const requiresSignIn = useAppSelector(selectAuthRequiresSignIn);
  const isAuthCallback = isAuthCallbackPath();
  const signInReturnTo = `${globalThis.location.pathname}${globalThis.location.search}${globalThis.location.hash}`;
  const { error: agentTokenError, token: agentToken } = useAssistantAccessToken(
    isAuthenticated,
    getAccessTokenSilently,
    auth0Config?.agentMcpAudience,
    user?.sub,
  );
  const { error: apiTokenError, isReady: isApiTokenProviderReady } =
    useApiTokenProvider(
      isAuthenticated,
      getAccessTokenSilently,
      user?.sub,
      getIdTokenClaims,
    );
  const assistantAuthorizationError = useAssistantAuthorization({
    enabled:
      isAuthenticated &&
      !isLoading &&
      !error &&
      !isAuthCallback &&
      !requiresSignIn &&
      isApiTokenProviderReady,
    error: agentTokenError,
    userId: user?.sub,
    reconnectRequestId,
    returnTo: signInReturnTo,
    loginWithRedirect,
  });
  const clearSession = useAuthSessionReset();
  const handleAuthReset = useCallback(() => {
    clearSession();
    void logout({ returnTo: globalThis.location.origin });
  }, [clearSession, logout]);
  const handleWorkspaceUnauthorized = useCallback(() => {
    setDiagnosticAccessTokenProvider(null);
    setAccessTokenProvider(null);
    setAuthServiceAccessTokenProvider(null);
    setRegistryAccessTokenProvider(null);
    queryClient.clear();
    dispatch(authSignInRequired());
  }, [dispatch]);
  const handleDeleteAccount = useCallback(async () => {
    await deleteAccount.mutateAsync();
    clearSession();
    await logout({ returnTo: globalThis.location.origin });
  }, [clearSession, deleteAccount, logout]);
  if (isLoading) {
    if (isAuthCallback) return <AuthCallbackStatus />;
    return <AuthLoadingScreen />;
  }
  if (error)
    return (
      <AuthErrorScreen detail={error.message} onSignOut={handleAuthReset} />
    );
  if (!isAuthenticated) {
    return (
      <UniversalEmailSignIn
        loginWithRedirect={loginWithRedirect}
        returnTo={signInReturnTo}
      />
    );
  }
  if (requiresSignIn) {
    return (
      <SessionExpiredRoute
        loginWithRedirect={loginWithRedirect}
        onDifferentAccount={handleAuthReset}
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
      agentTokenError={assistantAuthorizationError ?? agentTokenError}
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
