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
  "VITE_DEV_AUTH_BYPASS",
  "VITE_OTEL_COLLECTOR_ORIGIN",
  "VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT",
  "VITE_SCREENSHOT_MODE",
];

const publicClientEnvironment = Object.fromEntries(
  clientEnvironmentNames.map((name) => [
    `NEXT_PUBLIC_${name}`,
    process.env[name] ?? process.env[`NEXT_PUBLIC_${name}`],
  ]),
);
const apiOrigin =
  process.env.API_ORIGIN ?? process.env.VITE_API_ORIGIN ?? "http://api:8787";
const agentRuntimeOrigin =
  process.env.AGENT_RUNTIME_ORIGIN ??
  process.env.VITE_AGENT_RUNTIME_ORIGIN ??
  "http://user-facing-agent-runtime:8787";
const otlpOrigin =
  process.env.OTEL_COLLECTOR_ORIGIN ??
  process.env.VITE_OTEL_COLLECTOR_ORIGIN ??
  "http://otel-collector:4318";
const runtimeAgentManagerOrigin =
  process.env.RUNTIME_AGENT_MANAGER_ORIGIN ?? "http://manager:5790";

/** @type {import("next").NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/auth/v1/workspaces",
        destination: "/api/internal/auth/workspaces",
      },
      {
        source: "/auth/v1/workspaces/:path*",
        destination: "/api/internal/auth/workspaces/:path*",
      },
      {
        source: "/healthz",
        destination: "/api/healthz",
      },
      {
        source: "/.well-known/oauth-authorization-server",
        destination: "/api/oauth-authorization-server",
      },
      {
        source: "/runtime-agent-manager/:path*",
        destination: `${runtimeAgentManagerOrigin}/:path*`,
      },
      {
        source: "/api/copilotkit/:path*",
        destination: `${agentRuntimeOrigin}/api/copilotkit/:path*`,
      },
      {
        source: "/api/:path*",
        destination: `${apiOrigin}/api/:path*`,
      },
      {
        source: "/artifacts/:path*",
        destination: `${apiOrigin}/artifacts/:path*`,
      },
      {
        source: "/v1/traces/:path*",
        destination: `${otlpOrigin}/v1/traces/:path*`,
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
};

export default nextConfig;
