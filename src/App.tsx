import { Auth0Provider, useAuth0 } from "@auth0/auth0-react";
import type { AppState } from "@auth0/auth0-react";
import type { ReactNode } from "react";
import { lazy, Suspense, useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { setAccessTokenProvider } from "./api";
import { router } from "./app/router";
import "./auth/authConfig";
import {
  auth0Config,
  authorizationParams,
  missingAuth0ConfigKeys,
} from "./auth/authConfig";
import { AuthScreen } from "./auth/AuthScreen";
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
      <div className="auth-session" aria-label="Authenticated session">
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
  const missing = missingAuth0ConfigKeys().join(", ");
  return (
    <AuthScreen
      title={t("app.auth.config.title")}
      detail={t("app.auth.config.detail", { missing })}
    />
  );
}

function AuthScreen({ children, detail, title }: { children?: ReactNode; detail: string; title: string }) {
  const { t } = useTranslation();

  return (
    <main className="auth-screen" aria-labelledby="auth-screen-title">
      <section className="auth-card">
        <p className="eyebrow">{t("app.auth.surface")}</p>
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
