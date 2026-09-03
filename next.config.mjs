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
const apiOrigin = process.env.VITE_API_ORIGIN ?? "http://127.0.0.1:8877";
const agentRuntimeOrigin =
  process.env.VITE_AGENT_RUNTIME_ORIGIN ?? "http://127.0.0.1:8799";
const otlpOrigin =
  process.env.VITE_OTEL_COLLECTOR_ORIGIN ?? "http://127.0.0.1:4318";
const runtimeAgentManagerOrigin = "http://127.0.0.1:5790";

/** @type {import("next").NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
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
  reactStrictMode: true,
};

export default nextConfig;
