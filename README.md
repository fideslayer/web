# Web app

The FidesLayer web app uses Auth0 New Universal Login with Authorization Code + PKCE before rendering protected product routes. Authentication remains passwordless email OTP: FidesLayer collects the email address, while Auth0 hosts OTP entry and verification.

## Auth0 configuration

Build or serve the web app with these Vite variables:

- `VITE_AUTH0_DOMAIN=fideslayer.us.auth0.com`
- `VITE_AUTH0_CLIENT_ID=<Auth0 SPA application client ID>`
- `VITE_AUTH0_AUDIENCE=https://registry.fideslayer.com` (the canonical FidesLayer
  Registry API Auth0 audience)
- `VITE_AGENT_MCP_AUDIENCE=https://mcp.fideslayer.com` (or
  `http://127.0.0.1:8080/mcp` for local Compose)
- `VITE_AGENT_RUNTIME_URL=/api/copilotkit` (or the deployed runtime URL)
- `VITE_AGENT_RUNTIME_ORIGIN=http://127.0.0.1:8799` for local Vite proxying

The agent availability probe uses the same CopilotKit v2 single-route contract as execution: it sends an authenticated `POST` with `{ "method": "info" }` to `VITE_AGENT_RUNTIME_URL`. Do not expose or probe a separate `/info` path when the runtime is configured for single-route envelopes.

The browser requests `https://registry.fideslayer.com` access tokens from Auth0
and sends them in the bearer authorization header on `/api/v1/*` calls. The
standalone Auth Service validates the token, derives the trusted subject, and
owns or invokes the ABAC Policy Engine; Registry supplies resource/context
attributes and enforces the decision. The audience is an OAuth resource-server
identifier, not a public Registry routing declaration.

The user-facing agent requests a separate token for
`VITE_AGENT_MCP_AUDIENCE` with `fideslayer:read`, then sends that token only to
the agent runtime. The runtime forwards it to the MCP gateway; it must not use
the Registry API token for MCP tool calls.

`VITE_AUTH0_CLIENT_ID` must identify the public browser SPA. Never use the Auth0 Management API/M2M client in browser configuration or enable that client for Passwordless Email.

If any required Vite Auth0 value is missing, the app renders an Auth0 configuration screen instead of exposing product routes.

## Passwordless email flow

1. `/auth/email` collects only the email address.
2. The app calls Auth0 with `connection=email`, `login_hint`, and the exact `/auth/callback` redirect URI.
3. Auth0 Universal Login sends and verifies the OTP. FidesLayer does not render, store, or submit the code.
4. `@auth0/auth0-react` completes Authorization Code + PKCE and restores a validated internal return path.
5. Protected routes wait for an access token, and long-lived runtime tokens refresh.

`/auth/verify` belonged to the retired embedded `auth0-js` flow. It must not initiate authentication; stale links or tabs should return to `/auth/email`. Do not restore embedded cross-origin login, `skipRedirectCallback`, or the implicit grant to handle legacy tabs.

Universal Login visual customization is tracked in [issue #45](https://github.com/fideslayer/web/issues/45). Branding must preserve the provider-hosted OTP boundary.

## Tenant setup required

The Auth0 tenant must use New Universal Login with Identifier First and have a Passwordless Email connection named `email` enabled only for the SPA. The SPA must allow the exact `/auth/callback`, logout URL, and web origin for each deployed web origin, for example:

- `http://localhost:5173`
- `https://<staging-web-origin>`
- `https://<production-web-origin>`

It also needs the FidesLayer Registry API resource-server audience,
`https://registry.fideslayer.com`, which must match both
`VITE_AUTH0_AUDIENCE` and Auth Service `AUTH0_AUDIENCE`. The identifier comes
from the `api_audience` output of the canonical OpenTofu module in
[`fideslayer/infrastructure`](https://github.com/fideslayer/infrastructure/tree/main/infra/auth0).
