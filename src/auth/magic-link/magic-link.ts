import type { AuthLoginOptions } from "../session/auth-session-types";
import { z } from "zod";
import {
  auth0AuthorizationScope,
  auth0Config,
  auth0RedirectUri,
} from "../config/authConfig";
import { isAuthCallbackPath } from "../callback/auth-callback-path";

type LoginWithRedirect = (options?: AuthLoginOptions) => Promise<void>;

const SAVED_TX_KEY = "fideslayer.magicLink.transaction";
const AUTHORIZE_PARAM_KEYS = [
  "redirect_uri",
  "response_type",
  "response_mode",
  "scope",
  "audience",
  "state",
  "nonce",
  "code_challenge",
  "code_challenge_method",
] as const;
const transactionSchema = z.object({ state: z.string() });

function transactionKey(clientId: string) {
  return `a0.spajs.txs.${clientId}`;
}

function readSavedState(saved: string): string | null {
  try {
    const parsed = transactionSchema.safeParse(JSON.parse(saved));
    return parsed.success ? parsed.data.state : null;
  } catch {
    return null;
  }
}

// New Universal Login has no magic-link mode. The SDK builds the authorize URL
// (state, nonce, PKCE). We stop before navigating and pass those values to
// /passwordless/start, so the link opens a session the callback can redeem.
export async function sendMagicLink(
  email: string,
  returnTo: string,
  loginWithRedirect: LoginWithRedirect,
  fetchImpl: typeof fetch = fetch,
) {
  if (!auth0Config) throw new Error("Auth0 is not configured.");
  const authorizeUrls: URL[] = [];
  await loginWithRedirect({
    appState: { returnTo },
    authorizationParams: {
      audience: auth0Config.audience,
      connection: "email",
      redirect_uri: auth0RedirectUri,
      scope: auth0AuthorizationScope,
    },
    openUrl: (url) => {
      authorizeUrls.push(new URL(url));
    },
  });
  const authorizeUrl = authorizeUrls.at(0);
  if (!authorizeUrl) throw new Error("Auth0 did not build a sign-in request.");

  const authParams: Record<string, string> = {};
  for (const key of AUTHORIZE_PARAM_KEYS) {
    const value = authorizeUrl.searchParams.get(key);
    if (value !== null) authParams[key] = value;
  }

  // The link usually opens in a new tab, which has no sessionStorage, so carry the SDK transaction over.
  const transaction = sessionStorage.getItem(
    transactionKey(auth0Config.clientId),
  );
  if (transaction) localStorage.setItem(SAVED_TX_KEY, transaction);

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
        authParams,
      }),
    },
  );
  if (!response.ok) {
    const body = z
      .object({ error: z.string().optional() })
      .safeParse(await response.json().catch(() => null));
    throw Object.assign(new Error(`HTTP ${String(response.status)}`), {
      error: body.success ? body.data.error : undefined,
      statusCode: response.status,
    });
  }
}

// Restores the SDK's own transaction verbatim, only when the callback state matches.
export function restoreMagicLinkTransaction(
  clientId: string,
  location: Pick<Location, "pathname" | "search"> = globalThis.location,
): void {
  const query = new URLSearchParams(location.search);
  const state = query.get("state");
  if (!isAuthCallbackPath(location.pathname) || !query.has("code") || !state) {
    return;
  }
  const saved = localStorage.getItem(SAVED_TX_KEY);
  if (saved === null || readSavedState(saved) !== state) return;

  localStorage.removeItem(SAVED_TX_KEY);
  const key = transactionKey(clientId);
  if (sessionStorage.getItem(key) === null) sessionStorage.setItem(key, saved);
}
