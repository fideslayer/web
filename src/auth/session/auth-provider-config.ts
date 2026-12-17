// Pure parsing for the build-time provider switch. No SDK or browser APIs here.

export type AuthProviderKind = "auth0" | "oidc";

export type OidcRuntimeConfig = {
  authority: string;
  clientId: string;
  scope: string;
  audience?: string;
};

export type OidcEnv = {
  VITE_OIDC_AUDIENCE?: string;
  VITE_OIDC_AUTHORITY?: string;
  VITE_OIDC_CLIENT_ID?: string;
  VITE_OIDC_SCOPE?: string;
};

export const DEFAULT_OIDC_SCOPE = "openid profile email offline_access";

// Auth0 stays the default. Only the exact value "oidc" selects the generic provider.
export function resolveAuthProviderKind(
  value: string | undefined,
): AuthProviderKind {
  return value === "oidc" ? "oidc" : "auth0";
}

export function missingOidcConfigKeys(env: OidcEnv): string[] {
  const missing: string[] = [];
  if (!env.VITE_OIDC_AUTHORITY) missing.push("VITE_OIDC_AUTHORITY");
  if (!env.VITE_OIDC_CLIENT_ID) missing.push("VITE_OIDC_CLIENT_ID");
  return missing;
}

export function parseOidcConfig(env: OidcEnv): OidcRuntimeConfig | null {
  if (missingOidcConfigKeys(env).length > 0) return null;
  return {
    authority: (env.VITE_OIDC_AUTHORITY ?? "").replace(/\/+$/, ""),
    clientId: env.VITE_OIDC_CLIENT_ID ?? "",
    scope: env.VITE_OIDC_SCOPE || DEFAULT_OIDC_SCOPE,
    ...(env.VITE_OIDC_AUDIENCE ? { audience: env.VITE_OIDC_AUDIENCE } : {}),
  };
}
