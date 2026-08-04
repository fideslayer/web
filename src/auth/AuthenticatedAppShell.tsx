import { Auth0Provider, useAuth0 } from "@auth0/auth0-react";
import type { AppState } from "@auth0/auth0-react";
import { useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { setAccessTokenProvider } from "../api";
import { router } from "../app/router";
import { auth0Config, authorizationParams } from "./authConfig";
import { AuthScreen } from "./AuthScreen";

export default function AuthenticatedAppShell() {
  return (
    <Auth0Provider
      authorizationParams={authorizationParams}
      cacheLocation="localstorage"
      clientId={auth0Config.clientId}
      domain={auth0Config.domain}
      onRedirectCallback={restoreRedirectPath}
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

  useEffect(() => {
    if (!isAuthenticated) {
      setAccessTokenProvider(null);
      return;
    }
    setAccessTokenProvider(async () => getAccessTokenSilently());
    return () => setAccessTokenProvider(null);
  }, [getAccessTokenSilently, isAuthenticated]);

  if (isLoading) {
    return <AuthScreen title="Checking your session" detail="Preparing secure access to FidesLayer." />;
  }

  if (error) {
    return <AuthScreen title="Authentication failed" detail={error.message} />;
  }

  if (!isAuthenticated) {
    return (
      <AuthScreen
        title="Sign in to FidesLayer"
        detail="Use your Auth0 account to access protected flows, runs, evidence, and workspace settings."
      >
        <button onClick={() => void loginWithRedirect({ appState: { returnTo: window.location.pathname } })}>
          Continue with Auth0
        </button>
      </AuthScreen>
    );
  }

  return (
    <>
      <div className="auth-session" aria-label="Authenticated session">
        <span>{user?.email ?? user?.name ?? "Signed in"}</span>
        <button
          className="secondary-button"
          onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
        >
          Sign out
        </button>
      </div>
      <RouterProvider router={router} />
    </>
  );
}

function restoreRedirectPath(appState?: AppState) {
  window.history.replaceState({}, document.title, appState?.returnTo ?? window.location.pathname);
}
