import { Auth0Provider } from "@auth0/auth0-react";
import { type ReactNode } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "./app/router";

import { useTranslation } from "./i18n";
import { SecondaryCallbackRecovery } from "./auth/SecondaryCallbackRecovery";
import { AuthenticatedApp } from "./auth/AuthenticatedApp";
import { DevelopmentAuthBypass } from "./auth/DevelopmentAuthBypass";
import { AuthScreen } from "./auth/AuthScreen";
import { McpAuthorizationPage } from "./auth/McpAuthorizationPage";
import { isMcpAuthorizationPath } from "./auth/mcp-authorization-path";
import { restoreAuthRedirectPath } from "./auth/auth-redirect";
import {
  auth0Config,
  authorizationParams,
  devAuthBypassEnabled,
  missingAuth0ConfigKeys,
} from "./auth/authConfig";

export default function App() {
  if (isMcpAuthorizationPath()) {
    return <McpAuthorizationPage />; // screenshot-policy: nonvisual-navigation-rewire
  }

  if (devAuthBypassEnabled) {
    return (
      <DevelopmentAuthBypass>
        <RouterProvider router={router} />
      </DevelopmentAuthBypass>
    );
  }

  return <AuthenticatedRoot />;
}

// screenshot-policy: nonvisual-navigation-rewire
// This boundary is shared by the legacy entry and explicit Next callback pages.
export function AuthenticatedRoot({
  // screenshot-policy: nonvisual-navigation-rewire
  // Native Next routes inject a protected client route through this same provider.
  children = <AuthenticatedApp />,
}: {
  children?: ReactNode;
}) {
  if (devAuthBypassEnabled) return <>{children}</>;

  if (!auth0Config || !authorizationParams) {
    return <MissingAuth0Config />;
  }

  return (
    <Auth0Provider
      authorizationParams={authorizationParams}
      cacheLocation="localstorage"
      clientId={auth0Config.clientId}
      domain={auth0Config.domain}
      onRedirectCallback={restoreAuthRedirectPath}
      useRefreshTokens
      // screenshot-policy: nonvisual-query-rewire
      useRefreshTokensFallback
    >
      <SecondaryCallbackRecovery
        clientId={auth0Config.clientId}
        assistantAudience={auth0Config.agentMcpAudience}
        apiAudience={auth0Config.audience}
      >
        {children}
      </SecondaryCallbackRecovery>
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
