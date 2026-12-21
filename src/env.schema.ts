// shortcut: zod stays in the shell because Auth0 config validates env at startup; build-time validation would change the missing-config screen.
import { z } from "zod";

const optionalText = z.string().trim().min(1).optional();
const optionalHttpUrl = z.string().trim().url().optional();
const optionalRelativeOrHttpUrl = z
  .string()
  .trim()
  .refine(
    (value) =>
      value.startsWith("/") || z.string().url().safeParse(value).success,
    "must be a relative path or absolute URL",
  )
  .optional();

const publicEnvSchema = z.object({
  VITE_AGENT_RUNTIME_ORIGIN: optionalHttpUrl,
  VITE_AGENT_RUNTIME_URL: optionalRelativeOrHttpUrl,
  VITE_AGENT_MCP_AUDIENCE: optionalText,
  VITE_API_ORIGIN: optionalHttpUrl,
  VITE_APP_VERSION: optionalText,
  VITE_AUTH0_AUDIENCE: optionalText,
  VITE_AUTH0_CLIENT_ID: optionalText,
  VITE_AUTH0_DOMAIN: optionalText,
  VITE_AUTH0_EMAIL_CONNECTION: optionalText,
  VITE_AUTH_PROVIDER: z.enum(["auth0", "oidc"]).optional(),
  VITE_DEV_AUTH_BYPASS: z.enum(["true", "false"]).optional(),
  VITE_OIDC_AUDIENCE: optionalText,
  VITE_OIDC_AUTHORITY: optionalHttpUrl,
  VITE_OIDC_CLIENT_ID: optionalText,
  VITE_OIDC_SCOPE: optionalText,
  VITE_OTEL_COLLECTOR_ORIGIN: optionalHttpUrl,
  VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: optionalRelativeOrHttpUrl,
  VITE_POSTHOG_HOST: optionalRelativeOrHttpUrl,
  VITE_POSTHOG_KEY: optionalText,
  VITE_SCREENSHOT_MODE: z.enum(["true", "false"]).optional(),
});

/** Runtime allowlist for /config.js. Auth bypass and screenshot mode stay build-time only. */
export const clientEnvNames = publicEnvSchema
  .omit({ VITE_DEV_AUTH_BYPASS: true, VITE_SCREENSHOT_MODE: true })
  .keyof().options;

const requiredText = z.string().trim().min(1);

// The mode key lets one discriminated union pick the required provider settings.
const clientEnvSchema = z.preprocess(
  (raw) => {
    if (!raw || typeof raw !== "object") return raw;

    const env = raw as Record<string, unknown>;
    const bypass = env.VITE_DEV_AUTH_BYPASS ?? "false";
    const mode =
      bypass === "true"
        ? "bypass"
        : env.VITE_AUTH_PROVIDER === "oidc"
          ? "oidc"
          : "auth0";
    return { ...env, VITE_DEV_AUTH_BYPASS: bypass, AUTH_MODE: mode };
  },
  z.discriminatedUnion("AUTH_MODE", [
    publicEnvSchema.extend({
      AUTH_MODE: z.literal("bypass"),
      VITE_DEV_AUTH_BYPASS: z.literal("true"),
    }),
    publicEnvSchema.extend({
      AUTH_MODE: z.literal("auth0"),
      VITE_AUTH0_AUDIENCE: requiredText,
      VITE_AUTH0_CLIENT_ID: requiredText,
      VITE_AUTH0_DOMAIN: requiredText,
      VITE_DEV_AUTH_BYPASS: z.literal("false"),
    }),
    publicEnvSchema.extend({
      AUTH_MODE: z.literal("oidc"),
      VITE_OIDC_AUTHORITY: requiredText,
      VITE_OIDC_CLIENT_ID: requiredText,
      VITE_DEV_AUTH_BYPASS: z.literal("false"),
    }),
  ]),
);

type ClientEnv = z.infer<typeof publicEnvSchema>;

/** Build args often arrive as "" when unset, so blank values count as unset. */
function withoutBlankValues(
  raw: Record<string, unknown>,
): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(raw).map(([key, value]) => [
      key,
      typeof value === "string" && value.trim() === "" ? undefined : value,
    ]),
  );
}

export function parseClientEnv(raw: Record<string, unknown>) {
  return clientEnvSchema.safeParse(withoutBlankValues(raw));
}

export function normalizeClientEnv(raw: Record<string, unknown>): ClientEnv {
  return publicEnvSchema.parse(withoutBlankValues(raw));
}
