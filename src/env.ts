import { normalizeClientEnv, parseClientEnv } from "./env.schema";
import { readRuntimeClientConfig } from "./runtime/runtime-config";

declare global {
  interface Window {
    __FL_CONFIG__?: Record<string, string>;
  }
}

const viteEnvironment = (import.meta.env ?? {}) as Record<
  string,
  string | undefined
>;
const nextEnvironment: Record<string, string | undefined> =
  typeof process === "undefined"
    ? {}
    : {
        VITE_AGENT_RUNTIME_ORIGIN:
          process.env.NEXT_PUBLIC_VITE_AGENT_RUNTIME_ORIGIN,
        VITE_AGENT_RUNTIME_URL: process.env.NEXT_PUBLIC_VITE_AGENT_RUNTIME_URL,
        VITE_AGENT_MCP_AUDIENCE:
          process.env.NEXT_PUBLIC_VITE_AGENT_MCP_AUDIENCE,
        VITE_API_ORIGIN: process.env.NEXT_PUBLIC_VITE_API_ORIGIN,
        VITE_APP_VERSION: process.env.NEXT_PUBLIC_VITE_APP_VERSION,
        VITE_AUTH0_AUDIENCE: process.env.NEXT_PUBLIC_VITE_AUTH0_AUDIENCE,
        VITE_AUTH0_CLIENT_ID: process.env.NEXT_PUBLIC_VITE_AUTH0_CLIENT_ID,
        VITE_AUTH0_DOMAIN: process.env.NEXT_PUBLIC_VITE_AUTH0_DOMAIN,
        VITE_AUTH0_EMAIL_CONNECTION:
          process.env.NEXT_PUBLIC_VITE_AUTH0_EMAIL_CONNECTION,
        VITE_AUTH_PROVIDER: process.env.NEXT_PUBLIC_VITE_AUTH_PROVIDER,
        VITE_OIDC_AUDIENCE: process.env.NEXT_PUBLIC_VITE_OIDC_AUDIENCE,
        VITE_OIDC_AUTHORITY: process.env.NEXT_PUBLIC_VITE_OIDC_AUTHORITY,
        VITE_OIDC_CLIENT_ID: process.env.NEXT_PUBLIC_VITE_OIDC_CLIENT_ID,
        VITE_OIDC_SCOPE: process.env.NEXT_PUBLIC_VITE_OIDC_SCOPE,
        VITE_DEV_AUTH_BYPASS: process.env.NEXT_PUBLIC_VITE_DEV_AUTH_BYPASS,
        VITE_OTEL_COLLECTOR_ORIGIN:
          process.env.NEXT_PUBLIC_VITE_OTEL_COLLECTOR_ORIGIN,
        VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT:
          process.env.NEXT_PUBLIC_VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT,
        VITE_POSTHOG_HOST: process.env.NEXT_PUBLIC_VITE_POSTHOG_HOST,
        VITE_POSTHOG_KEY: process.env.NEXT_PUBLIC_VITE_POSTHOG_KEY,
        VITE_SCREENSHOT_MODE: process.env.NEXT_PUBLIC_VITE_SCREENSHOT_MODE,
      };
// /config.js (browser) or the container environment (server) overrides build-time values.
const runtimeEnvironment: Record<string, string | undefined> =
  typeof window === "undefined"
    ? typeof process === "undefined"
      ? {}
      : readRuntimeClientConfig(process.env)
    : (window.__FL_CONFIG__ ?? {});
const rawClientEnv: Record<string, string | undefined> = {
  ...viteEnvironment,
  ...nextEnvironment,
  ...runtimeEnvironment,
};

/** Public client variables, normalized once rather than read throughout the app. */
export const clientEnv = normalizeClientEnv(rawClientEnv);

export const viteMode = viteEnvironment.MODE ?? nextEnvironment.NODE_ENV;
export const screenshotMode = clientEnv.VITE_SCREENSHOT_MODE === "true";

/** Full validation keeps the app's missing-configuration screen available in non-bypass builds. */
const clientEnvValidation = parseClientEnv(rawClientEnv);

export function missingClientEnvKeys(): string[] {
  if (clientEnvValidation.success) return [];

  return [
    ...new Set(
      clientEnvValidation.error.issues.map((issue) => issue.path.join(".")),
    ),
  ];
}
