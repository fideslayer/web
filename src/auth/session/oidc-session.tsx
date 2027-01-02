import { WebStorageStateStore, type User } from "oidc-client-ts";
import { useCallback, useMemo, useRef, type ReactNode } from "react";
import { AuthProvider, useAuth } from "react-oidc-context";
import { z } from "zod";
import type { AuthAppState, AuthSession } from "./auth-session-types";
import type { OidcRuntimeConfig } from "./auth-provider-config";

// The state comes back from browser storage, so it is validated before use.
const appStateSchema = z
  .object({ returnTo: z.string().optional() })
  .passthrough();

// Adapter: maps react-oidc-context onto AuthSession. Authorization code + PKCE is the default
// response type. Tokens sit in localStorage, like the Auth0 cache, so other tabs share sign-in.
export function OidcSessionProvider({
  children,
  config,
  onRedirectCallback,
  redirectUri,
}: {
  children: ReactNode;
  config: OidcRuntimeConfig;
  onRedirectCallback: (appState?: AuthAppState) => void;
  redirectUri: string;
}) {
  return (
    <AuthProvider
      authority={config.authority}
      client_id={config.clientId}
      redirect_uri={redirectUri}
      response_type="code"
      scope={config.scope}
      automaticSilentRenew
      extraQueryParams={
        config.audience ? { audience: config.audience } : undefined
      }
      userStore={new WebStorageStateStore({ store: localStorage })}
      onSigninCallback={(user: User | void) =>
        onRedirectCallback(appStateSchema.safeParse(user?.state).data)
      }
    >
      {children}
    </AuthProvider>
  );
}

function toAuthUser(user: User | null | undefined) {
  const profile = user?.profile;
  if (!profile) return undefined;
  return {
    sub: typeof profile.sub === "string" ? profile.sub : undefined,
    email: typeof profile.email === "string" ? profile.email : undefined,
    name: typeof profile.name === "string" ? profile.name : undefined,
    given_name:
      typeof profile.given_name === "string" ? profile.given_name : undefined,
  };
}

export function useOidcSession(): AuthSession {
  const auth = useAuth();
  const latest = useRef(auth);
  latest.current = auth;

  const getAccessToken = useCallback(async (): Promise<string> => {
    const current = latest.current;
    let user = current.user;
    if (!user || user.expired) {
      user = (await current.signinSilent()) ?? undefined;
    }
    if (!user?.access_token) throw new Error("OIDC access token unavailable");
    return user.access_token;
  }, []);

  const getIdTokenClaims = useCallback(
    async () => latest.current.user?.profile,
    [],
  );

  const {
    error,
    isAuthenticated,
    isLoading,
    user,
    signinRedirect,
    signoutRedirect,
  } = auth;

  return useMemo<AuthSession>(
    () => ({
      error,
      isAuthenticated,
      isLoading,
      user: toAuthUser(user),
      login: (options) => signinRedirect({ state: options?.appState }),
      logout: ({ returnTo } = {}) =>
        signoutRedirect({ post_logout_redirect_uri: returnTo }),
      getAccessToken,
      getIdTokenClaims,
    }),
    [
      error,
      getAccessToken,
      getIdTokenClaims,
      isAuthenticated,
      isLoading,
      signinRedirect,
      signoutRedirect,
      user,
    ],
  );
}
