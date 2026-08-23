import { clientEnv } from "../env";

export const REQUIRED_SCOPES = ["fideslayer:read"] as const;
export const OPTIONAL_SCOPES = ["fideslayer:write"] as const;
export const PASSTHROUGH_SCOPES = new Set([
  "openid",
  "profile",
  "email",
  "offline_access",
]);
export type SupportedScope = "fideslayer:read" | "fideslayer:write";
const SUPPORTED_SCOPES = new Set<string>([
  "fideslayer:read",
  "fideslayer:write",
]);

export function isSupportedScope(scope: string): scope is SupportedScope {
  return SUPPORTED_SCOPES.has(scope);
}

export type AuthorizationRequest = {
  clientId: string;
  redirectUri: string;
  requestedScopes: string[];
  state: string | null;
};

export function readAuthorizationRequest(): AuthorizationRequest | null {
  const parameters = new URLSearchParams(globalThis.location.search);
  const clientId = parameters.get("client_id");
  const redirectUri = parameters.get("redirect_uri");
  if (!clientId || !redirectUri) return null;
  const requestedScopes = [
    ...new Set((parameters.get("scope") ?? "").split(/\s+/).filter(Boolean)),
  ];
  return {
    clientId,
    redirectUri,
    requestedScopes,
    state: parameters.get("state"),
  };
}

export function redirectWithError(
  request: AuthorizationRequest,
  error: string,
) {
  const redirect = new URL(request.redirectUri);
  redirect.searchParams.set("error", error);
  if (request.state) redirect.searchParams.set("state", request.state);
  globalThis.location.assign(redirect.toString());
}

export function authorizeWithAuth0(
  request: AuthorizationRequest,
  writeGranted: boolean,
) {
  const auth0Domain = clientEnv.VITE_AUTH0_DOMAIN;
  const audience = clientEnv.VITE_AGENT_MCP_AUDIENCE;
  if (!auth0Domain || !audience) {
    redirectWithError(request, "server_error");
    return;
  }
  const auth0 = new URL(`https://${auth0Domain}/authorize`);
  auth0.searchParams.set("client_id", request.clientId);
  auth0.searchParams.set("redirect_uri", request.redirectUri);
  auth0.searchParams.set("response_type", "code");
  auth0.searchParams.set(
    "scope",
    selectedScopes(request, writeGranted).join(" "),
  );
  auth0.searchParams.set("audience", audience);
  auth0.searchParams.set("prompt", "consent");
  if (request.state) auth0.searchParams.set("state", request.state);
  const parameters = new URLSearchParams(globalThis.location.search);
  for (const name of ["code_challenge", "code_challenge_method", "resource"]) {
    const value = parameters.get(name);
    if (value) auth0.searchParams.set(name, value);
  }
  globalThis.location.assign(auth0.toString());
}

function selectedScopes(request: AuthorizationRequest, writeGranted: boolean) {
  return [
    ...new Set([
      ...request.requestedScopes.filter((scope) =>
        PASSTHROUGH_SCOPES.has(scope),
      ),
      ...REQUIRED_SCOPES,
      ...(writeGranted ? OPTIONAL_SCOPES : []),
    ]),
  ];
}
