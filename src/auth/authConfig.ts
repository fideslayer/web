import { clientEnv, missingClientEnvKeys } from "../env";
import {
  parseOidcConfig,
  resolveAuthProviderKind,
  type OidcRuntimeConfig,
} from "./session/auth-provider-config";

export type Auth0RuntimeConfig = {
  audience: string;
  agentMcpAudience: string;
  clientId: string;
  domain: string;
};

const AUTH0_DOMAIN = clientEnv.VITE_AUTH0_DOMAIN ?? "";
const AUTH0_CLIENT_ID = clientEnv.VITE_AUTH0_CLIENT_ID ?? "";
const AUTH0_AUDIENCE = clientEnv.VITE_AUTH0_AUDIENCE ?? "";
const AGENT_MCP_AUDIENCE = clientEnv.VITE_AGENT_MCP_AUDIENCE ?? "";

export const devAuthBypassEnabled = clientEnv.VITE_DEV_AUTH_BYPASS === "true";
export const auth0RedirectUri = `${globalThis.location?.origin ?? ""}/auth/callback`;
export const auth0AuthorizationScope = "openid profile email offline_access";
export const assistantAuthorizationScope = "fideslayer:read fideslayer:write";

export const auth0Config: Auth0RuntimeConfig | null =
  AUTH0_DOMAIN && AUTH0_CLIENT_ID && AUTH0_AUDIENCE
    ? {
        audience: AUTH0_AUDIENCE,
        agentMcpAudience: AGENT_MCP_AUDIENCE,
        clientId: AUTH0_CLIENT_ID,
        domain: AUTH0_DOMAIN,
      }
    : null;

// Embedded OTP needs a custom domain and cross_origin_auth (infra#418); *.auth0.com refuses it.
export function isDefaultAuth0Domain(domain: string) {
  return domain.endsWith(".auth0.com");
}

export function missingAuth0ConfigKeys() {
  return missingClientEnvKeys().filter((key) => key.startsWith("VITE_AUTH0_"));
}

// Build-time switch. Auth0 is the default and keeps its existing behavior.
export const authProviderKind = resolveAuthProviderKind(
  clientEnv.VITE_AUTH_PROVIDER,
);

export const oidcConfig: OidcRuntimeConfig | null =
  authProviderKind === "oidc" ? parseOidcConfig(clientEnv) : null;

export const oidcRedirectUri = `${globalThis.location?.origin ?? ""}/auth/callback`;

export function missingAuthConfigKeys() {
  return authProviderKind === "oidc"
    ? missingClientEnvKeys().filter((key) => key.startsWith("VITE_OIDC_"))
    : missingAuth0ConfigKeys();
}

export const authorizationParams = auth0Config
  ? {
      audience: auth0Config.audience,
      redirect_uri: auth0RedirectUri,
      scope: auth0AuthorizationScope,
    }
  : null;
