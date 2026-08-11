import { normalizeClientEnv, parseClientEnv } from "./env.schema";

const rawClientEnv = import.meta.env as Record<string, string | undefined>;

/** Public Vite variables, normalized once rather than read throughout the app. */
export const clientEnv = normalizeClientEnv(rawClientEnv);

export const viteMode = import.meta.env.MODE;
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
