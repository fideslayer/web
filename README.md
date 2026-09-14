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

## User-facing agent MCP boundary

The web user-facing agent and a customer's Claude/Codex/Cursor installation are
peer clients of the public MCP Gateway. Both obtain an Auth0-issued access token
for `VITE_AGENT_MCP_AUDIENCE`; this is intentionally distinct from the Registry
API token. The signed-in web user obtains its MCP token silently with
`fideslayer:read` and sends it on authenticated user-facing-agent requests. The
web integration may use a separately deployed CopilotKit adapter, but that
adapter is not part of the product authorization model: it carries the user's
MCP-audience token to the gateway on the user's behalf.

```mermaid
flowchart LR
  classDef client fill:#075985,stroke:#7dd3fc,color:#fff
  classDef auth fill:#92400e,stroke:#fcd34d,color:#fff
  classDef gateway fill:#065f46,stroke:#6ee7b7,color:#fff
  classDef service fill:#7c2d12,stroke:#fdba74,color:#fff

  Web[Web user-facing agent]:::client
  Custom[Customer agent<br/>Claude / Codex / Cursor]:::client
  Auth0[Auth0<br/>login + OAuth token issuance]:::auth
  AuthService[Auth Service<br/>JWT validation + membership<br/>workspace + capability projection]:::auth
  Gateway[MCP Gateway<br/>tool routing + external policy]:::gateway
  Registry[Registry API<br/>final workspace / System ABAC]:::service

  Web -->|silent OAuth / PKCE<br/>MCP-audience user JWT| Auth0
  Custom -->|OAuth Authorization Code + PKCE<br/>MCP-audience user JWT| Auth0
  Web -->|user JWT<br/>MCP tools/list + tools/call| Gateway
  Custom -->|user JWT<br/>MCP tools/list + tools/call| Gateway
  Gateway -->|validate JWT + trusted context| AuthService
  Gateway -->|internal API key + signed assertion<br/>subject + workspace + nonce| Registry
```

Auth0 owns login and token issuance. Auth Service validates the user JWT and
projects trusted subject, membership, workspace, scope, and capability context.
The MCP Gateway routes the authorized tool call but does not own authentication.
It must never forward the original user JWT to Registry; Registry receives only
the gateway's internal credential plus a signed subject/workspace assertion and
enforces final resource ABAC.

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

Route screenshot baselines live beside the actual App Router `page.next.tsx` in
`app/<route>/screenshots/<state>.<viewport>.png`. The URL/output inventory is
`scripts/route-screenshot-manifest.mjs`; dynamic folders retain parameter names,
never fixture IDs. System captures use `/workspace/development/systems/...` and
belong to `app/workspace/[workspaceName]/systems/[systemId]`. Overview, settings,
and environments include desktop and mobile defaults. Distinct workspace detail
return-navigation scenarios remain covered; identical route aliases do not get
additional baselines.

Run `pnpm screenshots:routes` to capture deterministic fixtures in isolated
Playwright Chromium (fixed time, locale, timezone, and a 50-pixel unchanged
threshold). The capture-only Vite config mounts the existing named-workspace
flow-creation page missing from the legacy router; it does not change product
routing. Blank pages and application error screens fail generation. Review real
rendered content, commit generated PNGs, and rerun generation to verify stability.
The pre-push hook rejects modified, staged, or untracked screenshot PNGs in both
`app` and `src`.

Reusable Storybook component screenshots stay under `src/components`, with their
separate collision map in `scripts/screenshot-paths.mjs`. The component generator
rejects stories outside that owner tree, preventing legacy route Storybook output.
Existing `src/agent` screenshots and `screenshots/app-shell` navbar crops are
component/shell evidence, not full route baselines. Mobile overflow smoke captures
remain temporary diagnostic artifacts.
