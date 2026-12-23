import { z } from "zod";

// Server-side only. Reads plain process env, not the browser client env.
export type AuthorizationServerEnv = Record<string, string | undefined>;

export type AuthorizationServerMetadata = Record<string, unknown>;

type FetchImpl = typeof fetch;

const SCOPES_SUPPORTED = [
  "openid",
  "profile",
  "email",
  "offline_access",
  "fideslayer:read",
  "fideslayer:write",
];

const discoverySchema = z.object({
  token_endpoint: z.string().url(),
  registration_endpoint: z.string().url().optional(),
});

const DISCOVERY_TIMEOUT_MS = 5000;

// Returns null when the IdP discovery document cannot be read. The route then answers 503.
export async function buildAuthorizationServerMetadata({
  issuer,
  env,
  fetchImpl = fetch,
}: {
  issuer: string;
  env: AuthorizationServerEnv;
  fetchImpl?: FetchImpl;
}): Promise<AuthorizationServerMetadata | null> {
  if (env.VITE_AUTH_PROVIDER === "oidc") {
    // Discovery is server-to-server. An internal address, when set, is used only for that fetch.
    // The public authority still goes to the browser and to the issuer comparison.
    const internalAuthority = env.OIDC_AUTHORITY_INTERNAL_URL?.trim();
    return buildOidcMetadata(
      issuer,
      internalAuthority || env.VITE_OIDC_AUTHORITY,
      env.VITE_OIDC_AUTHORITY,
      fetchImpl,
    );
  }
  return buildAuth0Metadata(issuer, env);
}

function buildAuth0Metadata(
  issuer: string,
  env: AuthorizationServerEnv,
): AuthorizationServerMetadata {
  const domain = env.MCP_AUTH0_DOMAIN ?? env.VITE_AUTH0_DOMAIN ?? "";
  return {
    authorization_endpoint: `${issuer}/oauth/mcp/authorize`,
    code_challenge_methods_supported: ["S256"],
    grant_types_supported: ["authorization_code"],
    issuer,
    registration_endpoint: `https://${domain}/oidc/register`,
    response_types_supported: ["code"],
    scopes_supported: SCOPES_SUPPORTED,
    token_endpoint: `https://${domain}/oauth/token`,
  };
}

async function buildOidcMetadata(
  issuer: string,
  authority: string | undefined,
  publicAuthority: string | undefined,
  fetchImpl: FetchImpl,
): Promise<AuthorizationServerMetadata | null> {
  if (!authority) return null;
  const trimmed = authority.replace(/\/+$/, "");
  const publicBase = (publicAuthority ?? authority).replace(/\/+$/, "");
  const discoveryUrl = `${trimmed}/.well-known/openid-configuration`;
  // Endpoints the IdP publishes under the internal address are advertised under the public authority.
  const advertise = (endpoint: string) =>
    endpoint.startsWith(`${trimmed}/`)
      ? `${publicBase}${endpoint.slice(trimmed.length)}`
      : endpoint;

  let discovery: z.infer<typeof discoverySchema>;
  try {
    const response = await fetchImpl(discoveryUrl, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(DISCOVERY_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const parsed = discoverySchema.safeParse(
      await response.json().catch(() => null),
    );
    if (!parsed.success) return null;
    discovery = parsed.data;
  } catch {
    return null;
  }

  return {
    // The MCP authorize page stays in this app. The IdP has no equivalent page for it.
    authorization_endpoint: `${issuer}/oauth/mcp/authorize`,
    code_challenge_methods_supported: ["S256"],
    grant_types_supported: ["authorization_code"],
    issuer,
    ...(discovery.registration_endpoint
      ? { registration_endpoint: advertise(discovery.registration_endpoint) }
      : {}),
    response_types_supported: ["code"],
    scopes_supported: SCOPES_SUPPORTED,
    token_endpoint: advertise(discovery.token_endpoint),
  };
}
