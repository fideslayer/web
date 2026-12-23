import type { RedirectLoginOptions } from "@auth0/auth0-react";
import { z } from "zod";
import {
  auth0AuthorizationScope,
  auth0Config,
  auth0RedirectUri,
} from "./config/authConfig";

// Sign-in flow: send the code (passwordless/start, send: code), the user types it,
// /co/authenticate returns a login_ticket, then /authorize?login_ticket runs on the
// custom domain and /auth/callback finishes PKCE. Needs the custom domain and
// cross_origin_auth (infra#418). Never the implicit grant or skipRedirectCallback.
// Retired /auth/verify must not start auth; stale links return to /auth/email.
type LoginWithRedirect = (options?: RedirectLoginOptions) => Promise<void>;

export const EMAIL_CODE_LENGTH = 6;
export const EMAIL_CODE_COOLDOWN_SECONDS = 30;
const OTP_CREDENTIAL_TYPE =
  "http://auth0.com/oauth/grant-type/passwordless/otp";

export type EmailCodeErrorState = "wrong" | "expired" | "tooMany" | "error";

// Carries only a UI state. Provider codes and messages never leave this module.
export class EmailCodeError extends Error {
  readonly state: EmailCodeErrorState;

  constructor(state: EmailCodeErrorState) {
    super(state);
    this.name = "EmailCodeError";
    this.state = state;
  }
}

const providerErrorSchema = z.object({
  error: z.string().optional(),
  error_description: z.string().optional(),
});
const loginTicketSchema = z.object({ login_ticket: z.string() });
type ProviderError = z.infer<typeof providerErrorSchema>;

function requireConfig() {
  if (!auth0Config) throw new EmailCodeError("error");
  return auth0Config;
}

async function readProviderError(response: Response): Promise<ProviderError> {
  const parsed = providerErrorSchema.safeParse(
    await response.json().catch(() => null),
  );
  return parsed.success ? parsed.data : {};
}

// ponytail: matches Auth0 error text; confirm real /co/authenticate bodies once infra is live.
function mapErrorState(
  status: number,
  body: ProviderError,
): EmailCodeErrorState {
  const error = body.error ?? "";
  if (status === 429 || error === "too_many_attempts") return "tooMany";
  if (/expired/i.test(`${error} ${body.error_description ?? ""}`)) {
    return "expired";
  }
  if (error === "invalid_grant" || error === "access_denied") return "wrong";
  return "error";
}

export async function sendEmailCode(
  email: string,
  fetchImpl: typeof fetch = fetch,
) {
  const config = requireConfig();
  const response = await fetchImpl(
    `https://${config.domain}/passwordless/start`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: config.clientId,
        connection: "email",
        email,
        send: "code",
      }),
    },
  );
  if (!response.ok) {
    throw new EmailCodeError(
      mapErrorState(response.status, await readProviderError(response)),
    );
  }
}

// The SDK builds the authorize URL (state, nonce, PKCE) and saves its transaction
// in sessionStorage. We capture the URL and do not navigate. The same tab then
// follows it with login_ticket, so the callback finishes the login.
export async function verifyEmailCode({
  email,
  code,
  returnTo,
  loginWithRedirect,
  fetchImpl = fetch,
}: {
  email: string;
  code: string;
  returnTo: string;
  loginWithRedirect: LoginWithRedirect;
  fetchImpl?: typeof fetch;
}) {
  const config = requireConfig();
  const authorizeUrls: URL[] = [];
  await loginWithRedirect({
    appState: { returnTo },
    authorizationParams: {
      audience: config.audience,
      connection: "email",
      redirect_uri: auth0RedirectUri,
      scope: auth0AuthorizationScope,
    },
    openUrl: (url) => {
      authorizeUrls.push(new URL(url));
    },
  });
  const authorizeUrl = authorizeUrls.at(0);
  if (!authorizeUrl) throw new EmailCodeError("error");

  const response = await fetchImpl(`https://${config.domain}/co/authenticate`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: config.clientId,
      username: email,
      otp: code,
      realm: "email",
      credential_type: OTP_CREDENTIAL_TYPE,
    }),
  });
  if (!response.ok) {
    throw new EmailCodeError(
      mapErrorState(response.status, await readProviderError(response)),
    );
  }
  const ticket = loginTicketSchema.safeParse(
    await response.json().catch(() => null),
  );
  if (!ticket.success) throw new EmailCodeError("error");

  const ticketParam = encodeURIComponent(ticket.data.login_ticket);
  globalThis.location.assign(
    authorizeUrl.toString() + "&login_ticket=" + ticketParam,
  );
}
