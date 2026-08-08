import { z } from "zod";

const optionalText = z.string().trim().min(1).optional();
const optionalHttpUrl = z.string().trim().url().optional();
const optionalRelativeOrHttpUrl = z
  .string()
  .trim()
  .refine(
    (value) => value.startsWith("/") || z.string().url().safeParse(value).success,
    "must be a relative path or absolute URL",
  )
  .optional();

const publicEnvSchema = z.object({
  VITE_AGENT_RUNTIME_ORIGIN: optionalHttpUrl,
  VITE_AGENT_RUNTIME_URL: optionalRelativeOrHttpUrl,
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

const clientEnvSchema = publicEnvSchema.superRefine((env, context) => {
  if (env.VITE_DEV_AUTH_BYPASS === "true") return;

  for (const key of [
    "VITE_AUTH0_DOMAIN",
    "VITE_AUTH0_CLIENT_ID",
    "VITE_AUTH0_AUDIENCE",
  ] as const) {
    if (!env[key]) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "is required unless VITE_DEV_AUTH_BYPASS=true",
        path: [key],
      });
    }
  }
});

type ClientEnv = z.infer<typeof publicEnvSchema>;

export function parseClientEnv(raw: Record<string, string | undefined>) {
  return clientEnvSchema.safeParse(raw);
}

export function normalizeClientEnv(raw: Record<string, string | undefined>): ClientEnv {
  return publicEnvSchema.parse(raw);
}
