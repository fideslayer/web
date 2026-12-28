import { Auth0Provider, useAuth0 } from "@auth0/auth0-react";
import { useMemo, type ReactNode } from "react";
import type { AuthAppState, AuthSession } from "./auth-session-types";
import type { Auth0RuntimeConfig } from "../config/authConfig";

// Adapter: maps the Auth0 SDK onto AuthSession. The memo keeps function identities stable,
// because token effects depend on them.
export function useAuth0Session(): AuthSession {
  const auth0 = useAuth0();
  const {
    error,
    getAccessTokenSilently,
    getIdTokenClaims,
    isAuthenticated,
    isLoading,
    loginWithRedirect,
    logout,
    user,
  } = auth0;

  return useMemo<AuthSession>(
    () => ({
      error,
      isAuthenticated,
      isLoading,
      user,
      login: loginWithRedirect,
      logout: ({ returnTo } = {}) =>
        logout({ logoutParams: returnTo ? { returnTo } : {} }),
      getAccessToken: async (options) => {
        const token = await getAccessTokenSilently(options);
        if (!token) throw new Error("Auth0 returned no access token.");
        return token;
      },
      getIdTokenClaims,
    }),
    [
      error,
      getAccessTokenSilently,
      getIdTokenClaims,
      isAuthenticated,
      isLoading,
      loginWithRedirect,
      logout,
      user,
    ],
  );
}

export function Auth0SessionProvider({
  authorizationParams,
  children,
  clientId,
  domain,
  onRedirectCallback,
}: {
  authorizationParams: {
    audience: string;
    redirect_uri: string;
    scope: string;
  };
  children: ReactNode;
  clientId: Auth0RuntimeConfig["clientId"];
  domain: Auth0RuntimeConfig["domain"];
  onRedirectCallback: (appState?: AuthAppState) => void;
}) {
  return (
    <Auth0Provider
      authorizationParams={authorizationParams}
      cacheLocation="localstorage"
      clientId={clientId}
      domain={domain}
      onRedirectCallback={onRedirectCallback}
      useRefreshTokens
      useMrrt
      // screenshot-policy: nonvisual-query-rewire
      useRefreshTokensFallback
    >
      {children}
    </Auth0Provider>
  );
}
