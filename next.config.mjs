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
/** @type {import("next").NextConfig} */
const nextConfig = {
  // The checks workflow builds the production app next to the screenshot build; each needs its own output dir.
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  // The hook builds with its own tsconfig: next build rewrites it while Storybook reads tsconfig.json.
  ...(process.env.NEXT_TSCONFIG_PATH
    ? { typescript: { tsconfigPath: process.env.NEXT_TSCONFIG_PATH } }
    : {}),
  // Upstream proxying (API, agent runtime, OTLP, PostHog) lives in middleware.next.ts so origins resolve at runtime.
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
        source: "/config.js",
        destination: "/api/config",
      },
      {
        source: "/.well-known/oauth-authorization-server",
        destination: "/api/oauth-authorization-server",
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
