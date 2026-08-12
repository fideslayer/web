import { cast } from "./type-assertions";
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
  VITE_DEV_AUTH_BYPASS: z.enum(["true", "false"]).optional(),
  VITE_OTEL_COLLECTOR_ORIGIN: optionalHttpUrl,
  VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: optionalRelativeOrHttpUrl,
  VITE_SCREENSHOT_MODE: z.enum(["true", "false"]).optional(),
});

const requiredText = z.string().trim().min(1);

const clientEnvSchema = z.preprocess(
  (raw) => {
    if (!raw || typeof raw !== "object") return raw;

    const env = cast<Record<string, unknown>>(raw);
    return {
      ...env,
      VITE_DEV_AUTH_BYPASS: env.VITE_DEV_AUTH_BYPASS ?? "false",
    };
  },
  z.discriminatedUnion("VITE_DEV_AUTH_BYPASS", [
    publicEnvSchema.extend({ VITE_DEV_AUTH_BYPASS: z.literal("true") }),
    publicEnvSchema.extend({
      VITE_AUTH0_AUDIENCE: requiredText,
      VITE_AUTH0_CLIENT_ID: requiredText,
      VITE_AUTH0_DOMAIN: requiredText,
      VITE_DEV_AUTH_BYPASS: z.literal("false"),
    }),
  ]),
);

type ClientEnv = z.infer<typeof publicEnvSchema>;

export function parseClientEnv(raw: Record<string, string | undefined>) {
  return clientEnvSchema.safeParse(raw);
}

export function normalizeClientEnv(
  raw: Record<string, string | undefined>,
): ClientEnv {
  return publicEnvSchema.parse(raw);
}
