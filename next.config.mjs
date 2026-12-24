import { readFileSync } from "node:fs";

const clientEnvironmentNames = [
  "VITE_AGENT_RUNTIME_ORIGIN",
  "VITE_AGENT_RUNTIME_URL",
  "VITE_AGENT_MCP_AUDIENCE",
  "VITE_API_ORIGIN",
  "VITE_APP_VERSION",
  "VITE_AUTH0_AUDIENCE",
  "VITE_AUTH0_CLIENT_ID",
  "VITE_AUTH0_DOMAIN",
  "VITE_AUTH0_EMAIL_CONNECTION",
  "VITE_AUTH_PROVIDER",
  "VITE_DEV_AUTH_BYPASS",
  "VITE_OIDC_AUDIENCE",
  "VITE_OIDC_AUTHORITY",
  "VITE_OIDC_CLIENT_ID",
  "VITE_OIDC_SCOPE",
  "VITE_OTEL_COLLECTOR_ORIGIN",
  "VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT",
  "VITE_POSTHOG_HOST",
  "VITE_POSTHOG_KEY",
  "VITE_SCREENSHOT_MODE",
];

const publicClientEnvironment = Object.fromEntries(
  clientEnvironmentNames.map((name) => [
    `NEXT_PUBLIC_${name}`,
    process.env[name] ?? process.env[`NEXT_PUBLIC_${name}`],
  ]),
);
// The agent proxy only exists while the user-facing agent is on (src/agent/agentRuntime.ts).
const userFacingAgentEnabled = /userFacingAgentEnabled\s*=\s*true/.test(
  readFileSync(new URL("./src/agent/agentRuntime.ts", import.meta.url), "utf8"),
);
const agentRuntimeOrigin =
  process.env.AGENT_RUNTIME_ORIGIN ??
  process.env.VITE_AGENT_RUNTIME_ORIGIN ??
  "http://user-facing-agent-runtime:8787";
const otlpOrigin =
  process.env.OTEL_COLLECTOR_ORIGIN ??
  process.env.VITE_OTEL_COLLECTOR_ORIGIN ??
  "http://otel-collector:4318";

/** @type {import("next").NextConfig} */
const nextConfig = {
  // The checks workflow builds the production app next to the screenshot build; each needs its own output dir.
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  // The checks workflow builds with its own tsconfig: next build rewrites it while Storybook reads tsconfig.json.
  ...(process.env.NEXT_TSCONFIG_PATH
    ? { typescript: { tsconfigPath: process.env.NEXT_TSCONFIG_PATH } }
    : {}),
  async rewrites() {
    return [
      {
        source: "/runtime-config.js",
        destination: "/api/runtime-config",
      },
      {
        source: "/healthz",
        destination: "/api/healthz",
      },
      {
        source: "/.well-known/oauth-authorization-server",
        destination: "/api/oauth-authorization-server",
      },
      ...(process.env.API_ORIGIN
        ? [
            {
              source: "/api/v1/client-auth/diagnostics",
              destination: `${process.env.API_ORIGIN}/api/v1/client-auth/diagnostics`,
            },
          ]
        : []),
      ...(userFacingAgentEnabled
        ? [
            {
              source: "/api/copilotkit/:path*",
              destination: `${agentRuntimeOrigin}/api/copilotkit/:path*`,
            },
          ]
        : []),
      {
        source: "/v1/traces/:path*",
        destination: `${otlpOrigin}/v1/traces/:path*`,
      },
      // Same-origin PostHog proxy: ad blockers drop direct posthog.com calls.
      // Order matters: the static and array asset paths must match before /ingest.
      {
        source: "/ingest/static/:path*",
        destination: "https://eu-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/array/:path*",
        destination: "https://eu-assets.i.posthog.com/array/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://eu.i.posthog.com/:path*",
      },
    ];
  },
  env: publicClientEnvironment,
  eslint: {
    // The repository's pnpm lint command remains the authoritative lint gate.
    ignoreDuringBuilds: true,
  },
  pageExtensions: ["next.tsx", "next.ts", "next.jsx", "next.js"],
  output: "standalone",
  // Nested linked worktrees must emit the same standalone layout as a normal clone.
  outputFileTracingRoot: import.meta.dirname,
  reactStrictMode: true,
  // PostHog's ingest proxy requires trailing slashes to reach upstream unchanged.
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
