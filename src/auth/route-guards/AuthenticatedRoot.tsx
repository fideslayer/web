import type { ReactNode } from "react";
import { Auth0SessionProvider } from "../session/auth0-session";
import type { AuthAppState } from "../session/auth-session-types";
import { OidcSessionProvider } from "../session/oidc-session";
import { SecondaryCallbackRecovery } from "../fallback-screens/SecondaryCallbackRecovery";
import { MissingAuth0ConfigScreen } from "../fallback-screens/MissingAuth0ConfigScreen";
import { restoreAuthRedirectPath } from "../auth-redirect";
import { restoreMagicLinkTransaction } from "../magic-link/magic-link";
import {
  auth0Config,
  authorizationParams,
  authProviderKind,
  devAuthBypassEnabled,
  missingAuthConfigKeys,
  oidcConfig,
  oidcRedirectUri,
} from "../config/authConfig";

export function AuthenticatedRoot({
  // screenshot-policy: nonvisual-navigation-rewire
  // Native Next routes inject a protected client route through this same provider.
  children,
  onRedirectCallback = restoreAuthRedirectPath,
}: {
  children: ReactNode;
  onRedirectCallback?: (appState?: AuthAppState) => void;
}) {
  if (devAuthBypassEnabled) return <>{children}</>;

  if (authProviderKind === "oidc") {
    if (!oidcConfig) {
      return <MissingAuth0ConfigScreen missing={missingAuthConfigKeys()} />;
    }
    return (
      <OidcSessionProvider
        config={oidcConfig}
        onRedirectCallback={onRedirectCallback}
        redirectUri={oidcRedirectUri}
      >
        {children}
      </OidcSessionProvider>
    );
  }

  if (!auth0Config || !authorizationParams) {
    return <MissingAuth0ConfigScreen missing={missingAuthConfigKeys()} />;
  }
  // Before Auth0Provider mounts, so the SDK finds the transaction for a magic-link callback.
  restoreMagicLinkTransaction(auth0Config.clientId);

  return (
    <Auth0SessionProvider
      authorizationParams={authorizationParams}
      clientId={auth0Config.clientId}
      domain={auth0Config.domain}
      onRedirectCallback={onRedirectCallback}
    >
      <SecondaryCallbackRecovery
        clientId={auth0Config.clientId}
        assistantAudience={auth0Config.agentMcpAudience}
        apiAudience={auth0Config.audience}
        onRedirectCallback={onRedirectCallback}
      >
        {children}
      </SecondaryCallbackRecovery>
    </Auth0SessionProvider>
  );
}
