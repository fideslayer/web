import { issueRegistryToken } from "../generated/auth-service-client";
import { RegistryAccessError } from "./registry-access-error";

type IssuedRegistryToken = Awaited<ReturnType<typeof issueRegistryToken>>;
export type ParsedRegistryToken = {
  baseUrl: string;
  expiresAtMs: number;
  token: string;
};

// Refresh this long before expiry, but never let the margin swallow a short-lived token (half its life at most).
export const REFRESH_MARGIN_MS = 60_000;

/**
 * Checks an issued registry token and turns it into the origin and expiry the cache needs.
 * @param body The token response from auth-service.
 * @param workspaceId The workspace the token was requested for.
 * @param nowMs The current time in milliseconds.
 * @returns The registry origin, the bearer token, and the time the cache should refresh it.
 */
function parseRegistryToken(
  body: IssuedRegistryToken,
  workspaceId: string,
  nowMs: number,
): ParsedRegistryToken {
  if (body.workspace_id !== workspaceId) {
    throw new RegistryAccessError("token-workspace-mismatch");
  }
  const baseUrl = registryOriginFromAudience(body.audience);
  if (!Number.isFinite(body.expires_in) || body.expires_in <= 0) {
    throw new RegistryAccessError("token-lifetime-invalid");
  }
  return {
    baseUrl,
    expiresAtMs:
      nowMs +
      body.expires_in * 1000 -
      Math.min(REFRESH_MARGIN_MS, body.expires_in * 500),
    token: body.access_token,
  };
}

// The audience becomes the registry origin that receives the token, so it must be an absolute http(s) URL.
function registryOriginFromAudience(audience: string): string {
  let url: URL;
  try {
    url = new URL(audience);
  } catch {
    throw new RegistryAccessError("registry-url-invalid");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new RegistryAccessError("registry-url-invalid");
  }
  return url.href.replace(/\/+$/, "");
}

/**
 * Asks auth-service for a registry token for the workspace, using the user's sign-in.
 * @param workspaceId The workspace to request access for.
 * @param userTokenProvider Returns the user's sign-in token, or null when the user is signed out.
 * @returns The checked token, ready for the cache.
 */
export async function requestRegistryToken(
  workspaceId: string,
  userTokenProvider: (() => Promise<string | null>) | null,
): Promise<ParsedRegistryToken> {
  const userToken = await userTokenProvider?.();
  if (!userToken) throw new RegistryAccessError("sign-in-required");
  const body = await issueRegistryToken(workspaceId, userToken);
  return parseRegistryToken(body, workspaceId, Date.now());
}
