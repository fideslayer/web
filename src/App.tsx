import { Auth0Provider } from "@auth0/auth0-react";
import { lazy, Suspense, type ReactNode } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "./app/router";
import { setAccessTokenProvider } from "./api";
import { useTranslation } from "./i18n";
import { AuthenticatedApp } from "./auth/AuthenticatedApp";
import { WorkspaceContextProvider } from "./auth/workspace-context";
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

const LazyAgentRuntimeProvider = lazy(async () => {
  const module = await import("./agent/AgentRuntimeProvider");
  return { default: module.AgentRuntimeProvider };
});

export default function App() {
  if (isMcpAuthorizationPath()) {
    return <McpAuthorizationPage />; // screenshot-policy: nonvisual-navigation-rewire
  }

  if (devAuthBypassEnabled) {
    setAccessTokenProvider(null);
    return (
      <Suspense fallback={null}>
        <WorkspaceContextProvider fallbackWorkspaceIds={["development"]}>
          {/* screenshot-policy: nonvisual-query-rewire */}
          <LazyAgentRuntimeProvider token="dev-ui-token" tokenError={null}>
            <RouterProvider router={router} />
          </LazyAgentRuntimeProvider>
        </WorkspaceContextProvider>
      </Suspense>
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
      {children}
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
