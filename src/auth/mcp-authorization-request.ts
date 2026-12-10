import { clientEnv } from "../env";

/** The approval token the gateway sent. The gateway checks it; this page only passes it back. */
export type AuthorizationRequest = {
  approval: string;
  redirectUri: string | null;
};

export type AccessPreset = "limited" | "same_as_you";

export function readAuthorizationRequest(): AuthorizationRequest | null {
  const parameters = new URLSearchParams(globalThis.location.search);
  const approval = parameters.get("approval");
  if (!approval) return null;
  return { approval, redirectUri: parameters.get("redirect_uri") };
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
