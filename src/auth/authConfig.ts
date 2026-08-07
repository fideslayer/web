export type Auth0RuntimeConfig = {
  audience: string;
  clientId: string;
  domain: string;
};

const AUTH0_DOMAIN = import.meta.env.VITE_AUTH0_DOMAIN?.trim() ?? "";
const AUTH0_CLIENT_ID = import.meta.env.VITE_AUTH0_CLIENT_ID?.trim() ?? "";
const AUTH0_AUDIENCE = import.meta.env.VITE_AUTH0_AUDIENCE?.trim() ?? "";

export const devAuthBypassEnabled = import.meta.env.VITE_DEV_AUTH_BYPASS === "true";
export const auth0RedirectUri = `${globalThis.location.origin}/auth/callback`;

export const auth0Config: Auth0RuntimeConfig | null =
  AUTH0_DOMAIN && AUTH0_CLIENT_ID && AUTH0_AUDIENCE
    ? {
        audience: AUTH0_AUDIENCE,
        clientId: AUTH0_CLIENT_ID,
        domain: AUTH0_DOMAIN,
      }
    : null;

export function missingAuth0ConfigKeys() {
  return [
    ["VITE_AUTH0_DOMAIN", AUTH0_DOMAIN],
    ["VITE_AUTH0_CLIENT_ID", AUTH0_CLIENT_ID],
    ["VITE_AUTH0_AUDIENCE", AUTH0_AUDIENCE],
  ]
    .filter(([, value]) => !value)
    .map(([key]) => key);
}

export const authorizationParams = auth0Config
  ? {
      audience: auth0Config.audience,
      connection: "email",
      redirect_uri: auth0RedirectUri,
    }
  : null;
