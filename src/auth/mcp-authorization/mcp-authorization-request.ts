import { clientEnv } from "../../env";

/** The approval token the gateway sent. The gateway checks it; this page only passes it back. */
export type AuthorizationRequest = {
  approval: string;
  redirectUri: string | null;
  /** The requesting app's name, when the gateway sends it. Shown in place of the generic "this app". */
  clientName: string | null;
};

export type AccessPreset = "limited" | "same_as_you";

export function readAuthorizationRequest(): AuthorizationRequest | null {
  const parameters = new URLSearchParams(globalThis.location.search);
  const approval = parameters.get("approval");
  if (!approval) return null;
  const clientName = parameters.get("client_name")?.trim().slice(0, 80) || null;
  return { approval, redirectUri: parameters.get("redirect_uri"), clientName };
}

/** The gateway sends the browser back with this marker when the approval token is missing, tampered, expired or used. */
export function readRequestExpired(): boolean {
  return (
    new URLSearchParams(globalThis.location.search).get("error") ===
    "request_expired"
  );
}

/** The gateway origin. The approval page sends decisions only there. */
export function gatewayOrigin(): string | null {
  const audience = clientEnv.VITE_AGENT_MCP_AUDIENCE;
  if (!audience) return null;
  try {
    return new URL(audience).origin;
  } catch {
    return null;
  }
}

/** Sends the decision to the gateway. The gateway continues to Auth0 only on approve. */
export function sendDecision(
  request: AuthorizationRequest,
  decision: "approve" | "deny",
  preset: AccessPreset,
): boolean {
  const origin = gatewayOrigin();
  if (!origin) return false;
  const url = new URL("/oauth/approve", origin);
  url.searchParams.set("approval", request.approval);
  url.searchParams.set("decision", decision);
  if (decision === "approve") url.searchParams.set("preset", preset);
  globalThis.location.assign(url.toString());
  return true;
}

/** The host the access goes to, for the approval screen. Falls back to the raw value. */
export function describeRedirectTarget(redirectUri: string | null) {
  if (!redirectUri) return "";
  try {
    return new URL(redirectUri).host || redirectUri;
  } catch {
    return redirectUri;
  }
}
