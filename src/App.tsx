import { Auth0Provider, useAuth0 } from "@auth0/auth0-react";
import type { AppState } from "@auth0/auth0-react";
import { lazy, Suspense, useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { setAccessTokenProvider } from "./api";
import { router } from "./app/router";
import { AuthScreen } from "./auth/AuthScreen";
import { auth0Config, authorizationParams } from "./auth/authConfig";
import { I18nProvider, useTranslation } from "./i18n";

const AuthenticatedAppShell = lazy(() => import("./auth/AuthenticatedAppShell"));

export default function App() {
  return (
    <I18nProvider>
      <AuthGate />
    </I18nProvider>
  );
}

function AuthGate() {
  if (import.meta.env.VITE_DEV_AUTH_BYPASS === "true") {
    setAccessTokenProvider(null);
    return <RouterProvider router={router} />;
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
  const { t } = useTranslation();

  useEffect(() => {
    if (!isAuthenticated) {
      setAccessTokenProvider(null);
      return;
    }
    setAccessTokenProvider(async () => getAccessTokenSilently());
    return () => setAccessTokenProvider(null);
  }, [getAccessTokenSilently, isAuthenticated]);

  if (isLoading) {
    return <AuthScreen title={t("app.auth.checkingSession.title")} detail={t("app.auth.checkingSession.detail")} />;
  }

  if (error) {
    return <AuthScreen title={t("app.auth.error.title")} detail={error.message} />;
  }

  if (!isAuthenticated) {
    return (
      <AuthScreen
        title={t("app.auth.signIn.title")}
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
      <div className="auth-session" aria-label={t("app.layout.profileAria")}>
        <span>{user?.email ?? user?.name ?? t("app.auth.signedIn")}</span>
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

function MissingAuth0Config() {
  const { t } = useTranslation();
  return (
    <AuthScreen
      title={t("app.auth.config.title")}
      detail={t("app.auth.config.detail", {
        missing: "VITE_AUTH0_DOMAIN, VITE_AUTH0_CLIENT_ID, VITE_AUTH0_AUDIENCE",
      })}
    />
  );
}

function restoreRedirectPath(appState?: AppState) {
  window.history.replaceState({}, document.title, appState?.returnTo ?? window.location.pathname);
}
