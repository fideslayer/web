import { useAuth0 } from "@auth0/auth0-react";
import { useCallback, useEffect, type ReactNode } from "react";
import { SpanStatusCode, trace } from "@opentelemetry/api";
import { bestEffort } from "../agent/browser-telemetry";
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
import { UniversalEmailSignIn } from "./UniversalEmailSignIn";
import { setDiagnosticAccessTokenProvider } from "./auth0-diagnostic-attribution";
import { auth0Config, devAuthBypassEnabled } from "./authConfig";
import { identifyProductAnalyticsUser } from "../product-analytics";
import { DevelopmentAuthBypass } from "./DevelopmentAuthBypass";
import { AuthCallbackStatus } from "./callback/AuthCallbackStatus";
import { isAuthCallbackPath } from "./callback/auth-callback-path";
import { useApiTokenProvider } from "./use-api-token-provider";
import { useAssistantAccessToken } from "./use-assistant-access-token";
import { useAssistantAuthorization } from "./use-assistant-authorization";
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
// Same check as the session hint script: Auth0 SPA keeps its cache in localStorage.
// On storage errors, assume a session so the loading screen stays as before.
function hasStoredAuth0Session() {
  try {
    return Object.keys(localStorage).some((key) =>
      key.startsWith("@@auth0spajs@@::"),
    );
  } catch (error) {
    console.warn("fideslayer: could not read the Auth0 session key", error);
    // Renders before the OTel SDK starts; recording is a no-op until then.
    bestEffort(() => {
      const span = trace
        .getTracer("fideslayer-web")
        .startSpan("auth.session_key.read_failed");
      span.recordException(error instanceof Error ? error : String(error));
      span.setStatus({ code: SpanStatusCode.ERROR });
      span.end();
    });
    return true;
  }
}
function AuthenticatedRouteWithAuth0({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const {
    error,
    getAccessTokenSilently,
    getIdTokenClaims,
    isAuthenticated,
    isLoading,
    loginWithRedirect,
    logout,
    user,
  } = useAuth0();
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
    void logout({ logoutParams: { returnTo: globalThis.location.origin } });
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
    await logout({ logoutParams: { returnTo: globalThis.location.origin } });
  }, [clearSession, deleteAccount, logout]);
  if (isLoading) {
    if (isAuthCallback) return <AuthCallbackStatus />;
    // Signed-out visitors keep the sign-in card mounted, so the server card does not swap or shift.
    if (!hasStoredAuth0Session())
      return (
        <UniversalEmailSignIn
          loginWithRedirect={loginWithRedirect}
          returnTo={signInReturnTo}
        />
      );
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
