export type Auth0RuntimeConfig = {
  audience: string;
  clientId: string;
  domain: string;
};

const AUTH0_DOMAIN = import.meta.env.VITE_AUTH0_DOMAIN?.trim() ?? "";
const AUTH0_CLIENT_ID = import.meta.env.VITE_AUTH0_CLIENT_ID?.trim() ?? "";
const AUTH0_AUDIENCE = import.meta.env.VITE_AUTH0_AUDIENCE?.trim() ?? "";
const DEV_AUTH_BYPASS = import.meta.env.VITE_DEV_AUTH_BYPASS === "true";

const missingAuth0ConfigKeys = [
  ["VITE_AUTH0_DOMAIN", AUTH0_DOMAIN],
  ["VITE_AUTH0_CLIENT_ID", AUTH0_CLIENT_ID],
  ["VITE_AUTH0_AUDIENCE", AUTH0_AUDIENCE],
]
    .filter(([, value]) => !value)
    .map(([key]) => key);

if (missingAuth0ConfigKeys.length > 0 && !DEV_AUTH_BYPASS) {
  throw new Error(`Missing required Auth0 env vars: ${missingAuth0ConfigKeys.join(", ")}`);
}

export const auth0Config: Auth0RuntimeConfig = {
  audience: AUTH0_AUDIENCE,
  clientId: AUTH0_CLIENT_ID,
  domain: AUTH0_DOMAIN,
};

export const authorizationParams = {
  audience: auth0Config.audience,
  redirect_uri: window.location.origin,
};
