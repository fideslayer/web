# Web image deployment

The product Web App is a standalone service. It is not part of the landing
site's Cloudflare Pages deployment.

## Image contract

The image is built from this repository and runs the Next.js standalone server
on container port `80`.

- Image name: `fideslayer-web`
- Image reference: `<registry>/fideslayer-web:<40-character Git SHA>` or an
  equivalent immutable digest
- Container port: `80`
- Health path: `/healthz`
- Runtime target: Cloud Run service composed by `infrastructure`
- Public production host: `app.fideslayer.com`
- Public staging host: `app.staging.fideslayer.com`
- Public development host: `app.dev.fideslayer.com`

The server proxies `/api/` and `/artifacts/` to the Registry and
`/api/copilotkit/` to the user-facing agent runtime. Next.js resolves these
rewrite destinations at build time, so each environment's image is built with
the `API_ORIGIN`, `AGENT_RUNTIME_ORIGIN`, and optional `OTEL_COLLECTOR_ORIGIN`
build arguments; unset values fall back to the local Compose service names.
The runtime-agent-manager is not exposed through the Web App.

## Browser tracing

Browser tracing is opt-in. Set `VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` at
build time to export document-load, `fetch`, and XMLHttpRequest spans via OTLP
HTTP. Use a same-origin endpoint such as `/v1/traces`; nginx proxies it to the
private `otel-collector:4318` service, so the collector is never public.

For local Compose development, build the image with:

```sh
--build-arg VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=/v1/traces
```

The exporter carries the `fideslayer-web` service name, build version, and
Vite mode. It is disabled if the endpoint is unset, and its own OTLP requests
are excluded from browser instrumentation to prevent telemetry loops.

Auth0 values are Vite build arguments because they are bundled into browser
assets. They are public SPA configuration, not server credentials. The client ID
must be the IaC-managed browser SPA; never publish the Management API/M2M client:

- `VITE_AUTH0_DOMAIN`
- `VITE_AUTH0_CLIENT_ID`
- `VITE_AUTH0_AUDIENCE` — the Registry API audience
  `https://registry.fideslayer.com` from Infrastructure OpenTofu.

Every deployed origin must be represented on that same SPA client with an exact
`/auth/callback` URL, logout URL, and web origin. Restart or rebuild the web
artifact after changing these build-time values; hot reload does not replace the
startup environment. Release verification must complete the hosted Auth0 email
OTP flow, callback, authenticated navigation, and one protected API request.

## Auth-service origin (runtime)

The browser calls auth-service directly. `GET /runtime-config.js` hands it the
auth-service origin, read from the container's runtime environment when the
server handles the request. Unlike the Auth0 values above, this is not a build
argument, so one image serves every environment.

- Set `AUTH_SERVICE_PUBLIC_ORIGIN` to the public `https` origin of
  auth-service, for example `https://auth.example.com`. If it is unset, the
  server falls back to `AUTH_SERVICE_ORIGIN`.
- Plain `http` is accepted only for `localhost` or `127.0.0.1` outside
  production.
- If the value is unset, empty, not `https`, or only an internal `http`
  address, the origin is empty and the web client fails closed. It sends no
  request and no bearer token, and throws a configuration error. Sign-in and
  registry token minting then fail.

Rollout order: set `AUTH_SERVICE_PUBLIC_ORIGIN` on the web service before, or
together with, the image that contains the direct browser calls, then restart
the service. Changing it needs a restart, not a rebuild. Verify after the
restart that `GET /runtime-config.js` sets `__AUTH_SERVICE_BASE_URL__` to the
expected `https` origin and not to an empty string.

## GitHub Actions

GitHub Actions builds and publishes images. Lints, the build and scoped tests run in
`.github/workflows/checks.yml` on pull requests. The full tests, the WCAG audit, and screenshot validation run in
`.github/workflows/nightly-checks.yml` on a GitHub-hosted runner.

`.github/workflows/staging-image.yml` builds the image on every merge to
`develop` and pushes it to the staging registry. The workflow file is the source
of truth for image tags, build arguments, and the repository variables it reads.
Because the proxy origins are build arguments, each environment gets its own
image build; environment composition is owned by `infrastructure`.
