import { z } from "zod";
import {
  auth0AuthorizationScope,
  auth0Config,
  auth0RedirectUri,
} from "./authConfig";
import { isAuthCallbackPath } from "./callback/auth-callback-path";

const RETURN_TO_KEY = "fideslayer.magicLink.returnTo";

// New Universal Login has no magic-link mode, so the app starts the link itself.
// Auth0's /passwordless/verify_redirect opens an Auth0 session and returns to the
// callback without `state`; the app then runs the normal PKCE login on that session.
export async function sendMagicLink(
  email: string,
  returnTo: string,
  fetchImpl: typeof fetch = fetch,
) {
  if (!auth0Config) throw new Error("Auth0 is not configured.");
  localStorage.setItem(RETURN_TO_KEY, returnTo);
  const response = await fetchImpl(
    `https://${auth0Config.domain}/passwordless/start`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: auth0Config.clientId,
        connection: "email",
        email,
        send: "link",
        authParams: {
          redirect_uri: auth0RedirectUri,
          response_type: "code",
          scope: auth0AuthorizationScope,
        },
      }),
    },
  );
  if (!response.ok) {
    const body = z
      .object({ error_description: z.string() })
      .safeParse(await response.json().catch(() => null));
    throw new Error(
      body.success
        ? body.data.error_description
        : `HTTP ${String(response.status)}`,
    );
  }
}

export function isMagicLinkLanding(
  location: Pick<Location, "pathname" | "search"> = globalThis.location,
) {
  const query = new URLSearchParams(location.search);
  return (
    isAuthCallbackPath(location.pathname) &&
    query.has("code") &&
    !query.has("state")
  );
}

export function takeMagicLinkReturnTo() {
  const value = localStorage.getItem(RETURN_TO_KEY);
  localStorage.removeItem(RETURN_TO_KEY);
  // Only same-origin paths; never `//host` or absolute URLs.
  return value?.startsWith("/") && !value.startsWith("//") ? value : "/";
}
