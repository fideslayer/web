import { Auth0Provider, useAuth0 } from "@auth0/auth0-react";
import type { AppState } from "@auth0/auth0-react";
import { useEffect, useState } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "./app/router";
import { AgentRuntimeProvider } from "./agent/AgentRuntimeProvider";
import { setAccessTokenProvider } from "./api";
import { PasswordlessSignIn } from "./auth/PasswordlessSignIn";
import { AuthScreen } from "./auth/AuthScreen";
import { clearPasswordlessSession, readPasswordlessSession, type PasswordlessSession } from "./auth/passwordlessSession";
import {
  auth0Config,
  authorizationParams,
  devAuthBypassEnabled,
  missingAuth0ConfigKeys,
} from "./auth/authConfig";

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
    return <PasswordlessSignIn onAuthenticated={setPasswordlessSession} />;
  }

  return (
    <>
      <div className="auth-session" aria-label="Authenticated session">
        <span>{passwordlessSession?.email ?? passwordlessSession?.name ?? user?.email ?? user?.name ?? "Signed in"}</span>
        <button
          className="secondary-button"
          onClick={() => {
            if (passwordlessSession) {
              clearPasswordlessSession();
              setPasswordlessSession(null);
              return;
            }
            void logout({ logoutParams: { returnTo: window.location.origin } });
          }}
        >
          Sign out
        </button>
      </div>
      <AgentRuntimeProvider token={agentToken}>
        <RouterProvider router={router} />
      </AgentRuntimeProvider>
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
