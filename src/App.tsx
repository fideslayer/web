import { Auth0Provider, useAuth0 } from "@auth0/auth0-react";
import auth0 from "auth0-js";
import type { AppState } from "@auth0/auth0-react";
import { useCallback, useEffect, useState } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "./app/router";
import { AgentRuntimeProvider } from "./agent/AgentRuntimeProvider";
import { setAccessTokenProvider, api } from "./api";
import {
  clearSharedSession,
  publishSharedSession,
  subscribeToSharedSession,
} from "./auth/sessionBroadcast";
import { PasswordlessSignIn } from "./auth/PasswordlessSignIn";
import { AuthScreen } from "./auth/AuthScreen";
import { clearPasswordlessSession, readPasswordlessSession, type PasswordlessSession } from "./auth/passwordlessSession";
import { AuthSessionProvider } from "./auth/auth-session-context";
import {
  auth0Config,
  authorizationParams,
  devAuthBypassEnabled,
  missingAuth0ConfigKeys,
} from "./auth/authConfig";

const EXPLICIT_LOGOUT_KEY = "fideslayer.auth.explicit-logout";

export default function App() {
  if (devAuthBypassEnabled) {
    setAccessTokenProvider(null);
    return (
      <AgentRuntimeProvider token="dev-ui-token">
        <RouterProvider router={router} />
      </AgentRuntimeProvider>
    );
  }

  if (!auth0Config || !authorizationParams) {
    return <MissingAuth0Config />;
  }

  return (
    <Auth0Provider
      authorizationParams={authorizationParams}
      cacheLocation="localstorage"
      clientId={auth0Config.clientId}
      domain={auth0Config.domain}
      onRedirectCallback={restoreRedirectPath}
      skipRedirectCallback
      useRefreshTokens
    >
      <AuthenticatedApp />
    </Auth0Provider>
  );
}

function AuthenticatedApp() {
  const {
    error,
    getAccessTokenSilently,
    isAuthenticated,
    isLoading,
    loginWithRedirect,
    logout,
    user,
  } = useAuth0();
  const [passwordlessSession, setPasswordlessSession] = useState<PasswordlessSession | null>(() => readPasswordlessSession());
  const [skipSilentRecovery] = useState(() => window.sessionStorage.getItem(EXPLICIT_LOGOUT_KEY) === "1");

  useEffect(() => subscribeToSharedSession(setPasswordlessSession, () => setPasswordlessSession(null)), []);

  const handlePasswordlessAuthenticated = useCallback((session: PasswordlessSession) => {
    setPasswordlessSession(session);
    publishSharedSession(session);
  }, []);

  const handleSignOut = useCallback(() => {
    window.sessionStorage.setItem(EXPLICIT_LOGOUT_KEY, "1");
    clearPasswordlessSession();
    clearSharedSession();
    setPasswordlessSession(null);
    if (isAuthenticated) {
      void logout({ logoutParams: { returnTo: window.location.origin } });
      return;
    }
    window.location.replace(window.location.origin);
  }, [isAuthenticated, logout]);

  const handleDeleteAccount = useCallback(async () => {
    await api.deleteAccount();
    clearPasswordlessSession();
    clearSharedSession();
    setPasswordlessSession(null);
    await logout({ logoutParams: { returnTo: window.location.origin } });
  }, [logout]);

  useEffect(() => {
    if (skipSilentRecovery) {
      window.sessionStorage.removeItem(EXPLICIT_LOGOUT_KEY);
      return;
    }
    if (!auth0Config || passwordlessSession || window.location.hash.includes("access_token")) return;
    const webAuth = new auth0.WebAuth({
      audience: auth0Config.audience,
      clientID: auth0Config.clientId,
      domain: auth0Config.domain,
      redirectUri: window.location.origin,
      responseType: "token id_token",
      scope: "openid profile email",
    });
    webAuth.checkSession(
      { audience: auth0Config.audience, responseType: "token id_token", scope: "openid profile email" },
      (error, result) => {
        if (error || !result?.accessToken) return;
        handlePasswordlessAuthenticated({
          accessToken: result.accessToken,
          email: result.idTokenPayload?.email,
          name: result.idTokenPayload?.name,
          expiresAt: typeof result.expiresIn === "number" ? Date.now() + result.expiresIn * 1000 : undefined,
        });
      },
    );
  }, [handlePasswordlessAuthenticated, passwordlessSession, skipSilentRecovery]);
  const [agentToken, setAgentToken] = useState<string | null>(null);

  useEffect(() => {
    if (passwordlessSession) {
      setAgentToken(passwordlessSession.accessToken);
      setAccessTokenProvider(async () => passwordlessSession.accessToken);
      return () => {
        setAgentToken(null);
        setAccessTokenProvider(null);
      };
    }
    if (!isAuthenticated) {
      setAgentToken(null);
      setAccessTokenProvider(null);
      return;
    }

    let cancelled = false;
    const syncToken = async () => {
      const token = await getAccessTokenSilently();
      if (!cancelled) {
        setAgentToken(token);
        setAccessTokenProvider(async () => token);
      }
    };
    void syncToken();

    return () => {
      cancelled = true;
      setAgentToken(null);
      setAccessTokenProvider(null);
    };
  }, [getAccessTokenSilently, isAuthenticated, passwordlessSession]);

  if (isLoading) {
    return <AuthScreen title="Checking your session" detail="Preparing secure access to FidesLayer." />;
  }

  if (error) {
    return <AuthScreen title="Authentication failed" detail={error.message} />;
  }

  if (!isAuthenticated && !passwordlessSession) {
    return <PasswordlessSignIn onAuthenticated={handlePasswordlessAuthenticated} />;
  }

  return (
    <>
      <AuthSessionProvider
        email={passwordlessSession?.email ?? passwordlessSession?.name ?? user?.email ?? user?.name ?? "Signed in"}
        onDeleteAccount={handleDeleteAccount}
        onSignOut={handleSignOut}
      >
        <AgentRuntimeProvider token={agentToken}>
          <RouterProvider router={router} />
        </AgentRuntimeProvider>
      </AuthSessionProvider>
    </>
  );
}


function MissingAuth0Config() {
  const missing = missingAuth0ConfigKeys().join(", ");
  return (
    <AuthScreen
      title="Auth0 configuration required"
      detail={`Set ${missing} before serving the protected product UI.`}
    />
  );
}

function restoreRedirectPath(appState?: AppState) {
  window.history.replaceState({}, document.title, appState?.returnTo ?? window.location.pathname);
}
