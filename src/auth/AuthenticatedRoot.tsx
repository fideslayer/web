import { Auth0Provider, type AppState } from "@auth0/auth0-react";
import type { ReactNode } from "react";
import { SecondaryCallbackRecovery } from "./fallback-screens/SecondaryCallbackRecovery";
import { MissingAuth0ConfigScreen } from "./fallback-screens/MissingAuth0ConfigScreen";
import { restoreAuthRedirectPath } from "./auth-redirect";
import { restoreMagicLinkTransaction } from "./magic-link";
import {
  auth0Config,
  authorizationParams,
  devAuthBypassEnabled,
  missingAuth0ConfigKeys,
} from "./authConfig";

export function AuthenticatedRoot({
  // screenshot-policy: nonvisual-navigation-rewire
  // Native Next routes inject a protected client route through this same provider.
  children,
  onRedirectCallback = restoreAuthRedirectPath,
}: {
  children: ReactNode;
  onRedirectCallback?: (appState?: AppState) => void;
}) {
  if (devAuthBypassEnabled) return <>{children}</>;

  if (!auth0Config || !authorizationParams) {
    return <MissingAuth0ConfigScreen missing={missingAuth0ConfigKeys()} />;
  }
  // Before Auth0Provider mounts, so the SDK finds the transaction for a magic-link callback.
  restoreMagicLinkTransaction(auth0Config.clientId);

  return (
    <Auth0Provider
      authorizationParams={authorizationParams}
      cacheLocation="localstorage"
      clientId={auth0Config.clientId}
      domain={auth0Config.domain}
      onRedirectCallback={onRedirectCallback}
      useRefreshTokens
      useMrrt
      // screenshot-policy: nonvisual-query-rewire
      useRefreshTokensFallback
    >
      <SecondaryCallbackRecovery
        clientId={auth0Config.clientId}
        assistantAudience={auth0Config.agentMcpAudience}
        apiAudience={auth0Config.audience}
        onRedirectCallback={onRedirectCallback}
      >
        {children}
      </SecondaryCallbackRecovery>
    </Auth0Provider>
  );
}
