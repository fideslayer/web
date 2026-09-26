# Web image deployment

The product Web App is a standalone service. It is not part of the landing
site's Cloudflare Pages deployment.

The static Cloudflare Pages delivery path is defined in
`.github/workflows/cloudflare-pages.yml`: `main` deploys the production Pages
project and `staging` deploys the stable staging project. It deploys the exact
artifact validated by its preceding build job. The environment supplies public
Vite configuration and `PAGES_API_BASE_URL` are environment-scoped GitHub
variables; the API URL is serialized into the deployed runtime config rather
than baked into the common build. The Cloudflare token is a least-privilege
secret; the API, Auth0, and agent runtime remain separate services.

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

## GitHub Actions

`.github/workflows/web-image.yml` builds the image for Web App changes on pull
requests and pushes to `main`. The validation job does not publish or change
cloud resources.

The same workflow has a manual `workflow_dispatch` publish path for staging. It
uses GitHub OIDC and requires the protected `staging` environment to provide:

- `AWS_ROLE_ARN` secret;
- `AWS_REGION` variable;
- `VITE_AUTH0_DOMAIN` variable;
- `VITE_AUTH0_CLIENT_ID` variable; and
- `VITE_AUTH0_AUDIENCE` variable, set to `https://registry.fideslayer.com`.

The publish path tags the image with the exact Git SHA. It does not use
`latest`, long-lived AWS keys, or production credentials. Production promotion
must reuse the staging image reference through `infrastructure` rather than
rebuilding the image.

## One-time prerequisites

Before using the publish path, an administrator must configure:

1. an ECR repository named `fideslayer-web` (or pass an approved repository
   name to the manual workflow);
2. a GitHub `staging` Environment;
3. an AWS OIDC trust policy limited to this repository and staging ref;
4. an environment-scoped deploy role with ECR push permissions; and
5. the real Auth0 public browser configuration variables.

This workflow publishes the immutable service artifact only. ECS services,
ALB routing, DNS, TLS, secrets, and environment composition remain owned by
`infrastructure`.
