import type { NextApiResponse } from "next";
import { clientEnvNames } from "../env.schema";

/**
 * On-prem installs set these without the build-tool prefix (AUTH_PROVIDER=oidc,
 * OIDC_AUTHORITY=...). They are served to the browser under the VITE_ names the app reads.
 * Only the sign-in settings get aliases: API_ORIGIN means the server-side proxy target.
 */
const unprefixedNames = [
  "AUTH_PROVIDER",
  "OIDC_AUTHORITY",
  "OIDC_CLIENT_ID",
  "OIDC_AUDIENCE",
  "OIDC_SCOPE",
];

/** Public client settings read from a process environment at request time, not build time. */
export function readRuntimeClientConfig(
  environment: Record<string, string | undefined>,
): Record<string, string> {
  const config: Record<string, string> = {};
  for (const name of clientEnvNames) {
    const value = environment[name] ?? environment[`NEXT_PUBLIC_${name}`];
    if (value?.trim()) config[name] = value;
  }
  for (const name of unprefixedNames) {
    const prefixed = environment[`VITE_${name}`];
    const chosen = prefixed?.trim() ? prefixed : environment[name];
    if (chosen?.trim()) config[`VITE_${name}`] = chosen;
  }
  return config;
}

/** Sends a runtime script with the same headers for every runtime endpoint. */
export function sendRuntimeScript(
  response: NextApiResponse,
  script: string,
): void {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("Content-Type", "text/javascript; charset=utf-8");
  response.status(200).send(script);
}

/** JavaScript served as /config.js; the browser reads it as window.__FL_CONFIG__. */
export function runtimeConfigScript(config: Record<string, string>): string {
  // "<" is escaped so no value can close the script element or start a comment.
  const json = JSON.stringify(config).replace(/</g, "\\u003c");
  return `window.__FL_CONFIG__=${json};\n`;
}
