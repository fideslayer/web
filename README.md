# Web app

The FidesLayer web app uses Auth0 New Universal Login with Authorization Code + PKCE before rendering protected product routes. Authentication remains passwordless email OTP: FidesLayer collects the email address and the code, while Auth0 sends and verifies the code.

## Local setup

You need Git, Node.js 24 and pnpm (`corepack enable`). Then run:

```sh
sh scripts/setup.sh
pnpm dev
```

The script checks out the submodules, installs the dependencies from the
lockfile and makes `.env.local` from `.env.example` when you have none. You can
run it again at any time; it never changes an existing `.env.local`. It holds no
secrets and starts nothing.

The app answers on `http://localhost:5173`. To sign in, set
`VITE_AUTH0_CLIENT_ID` in `.env.local` and run the
[Auth Service](https://github.com/fideslayer/auth-service) and the
[Registry](https://github.com/fideslayer/registry). Those repositories own their
setup. Set `AUTH_SERVICE_PUBLIC_ORIGIN` when the Auth Service does not listen on
`http://localhost:8788`. The Auth Service gives the browser the Registry address.

## Next.js runtime and incremental migration

Next.js App Router owns all application URLs in `app/**/page.next.tsx`.
Run `pnpm dev` on port 5173, `pnpm build` for the production build, and
`pnpm preview --port 5173` to serve it. The `*:next` commands remain aliases.
Configure `API_ORIGIN` and `AGENT_RUNTIME_ORIGIN` for server-side proxying;
Next rewrite destinations are resolved at build time.

The obsolete React Router application route tables, Vite bootstrap, and
application Vite configuration have been removed. Existing page components in
`src/app` remain shared implementation modules, not a second routing system.
Component tests and Storybook still use isolated MemoryRouter/Next API adapters
in `src/legacy`; migrating those harnesses is a separate incremental step.
The non-routing `src/app/system-route-match.ts` helper also still uses React
Router's `matchPath`; it does not create a router or register application routes.
Vite remains a test/Storybook build dependency, not an application server.

`pnpm test:next-navigation` verifies real Next direct entry, links, and browser
history against deterministic APIs. Route screenshots and WCAG audits also run
Next standalone. `pnpm check:chunks` measures gzip sizes from Next manifests:
shared root/application JS (700 KiB), all emitted CSS (500 KiB), and the largest
root/application-plus-route or lazy-chunk group (1 MiB). The separate lazy-group
budget includes framework overhead absent from the former Vite entry budget;
it is not a claim that all recursively loaded lazy dependencies fit in 1 MiB.
Tests reject missing asset sets and oversized dynamic JS/CSS.

## Dynamic dashboard plugins

Dashboard plugins live in one folder per plugin, with their component, styles,
and tests colocated. The grid composes plugin definitions; shared dashboard state,
viewport handling, and AG-UI agent integration remain in the parent folder.

```text
src/app/dynamic-dashboard/
├── DynamicDashboardGrid.tsx
├── AgentDashboardGrid.tsx
├── dashboard-state.ts
├── dynamic-dashboard-grid.css
└── plugins/
    └── clock/
        ├── ClockBlock.tsx
        ├── ClockBlock.browser.test.tsx
        ├── create-clock-plugin.tsx
        └── dashboard-clock.css
```

The clock factory owns its translated title, permitted size, and renderer. This
organization does not add a registry or change the spatial-grid package or agent
runtime contract.

## Auth0 configuration

Build or serve the web app with these public variables (the existing `VITE_` names are retained). Local development uses the dev tenant and dev audience from `.env.example`. Deployed builds use each environment's values; production values are shown:

- `VITE_AUTH0_DOMAIN=fideslayer.us.auth0.com` (production; local dev uses `fideslayer-dev.us.auth0.com`)
- `VITE_AUTH0_CLIENT_ID=<Auth0 SPA application client ID>`
- `VITE_AUTH0_AUDIENCE=https://registry.fideslayer.com` (the production Registry API Auth0 audience; local dev uses `https://registry.dev.fideslayer.com`)
- `VITE_AGENT_MCP_AUDIENCE=https://mcp.fideslayer.com` (or
  `http://127.0.0.1:8080/mcp` for local Compose)
- `VITE_AGENT_RUNTIME_URL=/api/copilotkit` (or the deployed runtime URL)
- `AGENT_RUNTIME_ORIGIN=http://127.0.0.1:8799` for local Next proxying

The agent availability probe uses the same CopilotKit v2 single-route contract as execution: it sends an authenticated `POST` with `{ "method": "info" }` to `VITE_AGENT_RUNTIME_URL`. Do not expose or probe a separate `/info` path when the runtime is configured for single-route envelopes.

The browser requests access tokens for the configured `VITE_AUTH0_AUDIENCE` (`https://registry.fideslayer.com` in production) from Auth0 and sends them in the bearer authorization header on `/api/v1/*` calls. The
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

Signed-out users sign in with an emailed link or a 6-digit code. No password is needed.

## Tenant setup required

The Auth0 tenant must use New Universal Login with Identifier First and have a Passwordless Email connection named `email` enabled only for the SPA. The SPA must allow the exact `/auth/callback`, logout URL, and web origin for each deployed web origin, for example:

- `http://localhost:5173`
- `https://<staging-web-origin>`
- `https://<production-web-origin>`

It also needs the FidesLayer Registry API resource-server audience of that
tenant (`https://registry.dev.fideslayer.com` in dev,
`https://registry.fideslayer.com` in production), which must match both
`VITE_AUTH0_AUDIENCE` and Auth Service `AUTH0_AUDIENCE`. The identifier comes
from the `api_audience` output of the canonical OpenTofu module in
[`fideslayer/infrastructure`](https://github.com/fideslayer/infrastructure/tree/main/infra/auth0).

Route screenshot baselines live beside the actual App Router `page.next.tsx` in
`app/<route>/screenshots/<state>.<viewport>.png`. The URL/output inventory is
`scripts/route-manifest/route-screenshot-manifest.mjs`; dynamic folders retain parameter names,
never fixture IDs. System captures use `/workspace/development/systems/...` and
belong to `app/workspace/[workspaceName]/systems/[systemId]`. Overview, settings,
and environments include desktop and mobile defaults. Distinct workspace detail
return-navigation scenarios remain covered; identical route aliases do not get
additional baselines.

Run `pnpm screenshots:routes` to capture deterministic fixtures in isolated
Playwright Chromium (fixed time, locale, timezone, and a 50-pixel unchanged
threshold). Every screenshot command runs in the Playwright image pinned in
`scripts/pinned-browser/in-pinned-browser.sh`, so PNGs match across macOS and Linux.
Docker must be running; the commands fail with a clear message if it is not.
The runner builds and serves Next standalone with isolated mock API origins.
Request interception keeps reused builds pointed at the current mocks.
Blank pages and application error screens fail generation. Review real
rendered content, commit generated PNGs, and rerun generation to verify stability.
The nightly checks reject modified, staged, or untracked screenshot PNGs in both
`app` and `src`.

Reusable Storybook component screenshots stay under `src/components`, with their
separate collision map in `scripts/screenshot-tooling/screenshot-paths.mjs`. The component generator
rejects stories outside that owner tree, preventing legacy route Storybook output.
Existing `src/agent` screenshots and `screenshots/app-shell` navbar crops are
component/shell evidence, not full route baselines. Mobile overflow smoke captures
remain temporary diagnostic artifacts.

## License

The web app is source-available under the [Functional Source License, Version 1.1, ALv2 Future License](LICENSE.md) (FSL-1.1-ALv2). You may use it for any purpose except a competing use. Each version becomes available under the Apache License, Version 2.0, two years after its release.
