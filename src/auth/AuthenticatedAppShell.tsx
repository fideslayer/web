import { Auth0Provider, useAuth0 } from "@auth0/auth0-react";
import type { AppState } from "@auth0/auth0-react";
import { useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { setAccessTokenProvider } from "../api";
import { router } from "../app/router";
import { auth0Config, authorizationParams } from "./authConfig";
import { AuthScreen } from "./AuthScreen";
import { useTranslation } from "../i18n";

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

  useEffect(() => {
    if (!isAuthenticated) {
      setAccessTokenProvider(null);
      return;
    }
    setAccessTokenProvider(async () => getAccessTokenSilently());
    return () => setAccessTokenProvider(null);
  }, [getAccessTokenSilently, isAuthenticated]);

  if (isLoading) {
    return <AuthScreen title={t("wf.auth.checking")} detail={t("app.auth.checkingSession.detail")} />;
  }

  if (error) {
    return <AuthScreen title={t("wf.auth.failed")} detail={error.message} />;
  }

  if (!isAuthenticated) {
    return (
      <AuthScreen
        title={t("wf.auth.signIn")}
        detail={t("app.auth.signIn.detail")}
      >
        <button onClick={() => void loginWithRedirect({ appState: { returnTo: window.location.pathname } })}>
          {t("app.auth.signIn.action")}
        </button>
      </AuthScreen>
    );
  }

  return (
    <>
      <div className="auth-session" aria-label={t("app.auth.signedIn")}>
        <span>{user?.email ?? user?.name ?? t("wf.auth.signedIn")}</span>
        <button
          className="secondary-button"
          onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
        >
          {t("app.auth.signOut")}
        </button>
      </div>
      <RouterProvider router={router} />
    </>
  );
}

function restoreRedirectPath(appState?: AppState) {
  window.history.replaceState({}, document.title, appState?.returnTo ?? window.location.pathname);
}
