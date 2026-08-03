# Web app

The FidesLayer web app uses Auth0 PKCE login before rendering protected product routes.

## Auth0 configuration

Build or serve the web app with these Vite variables:

- `VITE_AUTH0_DOMAIN=fideslayer.us.auth0.com`
- `VITE_AUTH0_CLIENT_ID=<Auth0 SPA application client ID>`
- `VITE_AUTH0_AUDIENCE=<FidesLayer Auth0 API audience>`

The browser requests access tokens from Auth0 with the configured audience and sends them as `Authorization: Bearer <token>` on `/api/v1/*` calls. The API validates those tokens with `AUTH0_ISSUER`, `AUTH0_AUDIENCE`, and `AUTH0_JWKS_URL`.

If any required Vite Auth0 value is missing, the app renders an Auth0 configuration screen instead of exposing product routes.

## Tenant setup required

The Auth0 tenant must have a SPA application with callback/logout/web origin URLs for each deployed web origin, for example:

- `http://localhost:5173`
- `https://<staging-web-origin>`
- `https://<production-web-origin>`

It also needs a product API/resource server audience that matches both `VITE_AUTH0_AUDIENCE` and server `AUTH0_AUDIENCE`.
