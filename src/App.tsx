import { Auth0Provider } from "@auth0/auth0-react";
import type { AppState } from "@auth0/auth0-react";
import { RouterProvider } from "react-router-dom";
import { router } from "./app/router";
import { AgentRuntimeProvider } from "./agent/AgentRuntimeProvider";
import { setAccessTokenProvider } from "./api";
import { useTranslation } from "./i18n";
import { AuthenticatedApp } from "./auth/AuthenticatedApp";
import { AuthScreen } from "./auth/AuthScreen";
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

function restoreRedirectPath(appState?: AppState) {
  window.history.replaceState({}, document.title, appState?.returnTo ?? window.location.pathname);
}
