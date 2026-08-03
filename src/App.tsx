import { Auth0Provider, useAuth0 } from "@auth0/auth0-react";
import type { AppState } from "@auth0/auth0-react";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "./app/router";
import { setAccessTokenProvider } from "./api";
import {
  auth0Config,
  authorizationParams,
  missingAuth0ConfigKeys,
} from "./auth/authConfig";

export default function App() {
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

function MissingAuth0Config() {
  const missing = missingAuth0ConfigKeys().join(", ");
  return (
    <AuthScreen
      title="Auth0 configuration required"
      detail={`Set ${missing} before serving the protected product UI.`}
    />
  );
}

function AuthScreen({ children, detail, title }: { children?: ReactNode; detail: string; title: string }) {
  return (
    <main className="auth-screen" aria-labelledby="auth-screen-title">
      <section className="auth-card">
        <p className="eyebrow">Secure access</p>
        <h1 id="auth-screen-title">{title}</h1>
        <p className="muted">{detail}</p>
        {children ? <div className="auth-actions">{children}</div> : null}
      </section>
    </main>
  );
}

function restoreRedirectPath(appState?: AppState) {
  window.history.replaceState({}, document.title, appState?.returnTo ?? window.location.pathname);
}
