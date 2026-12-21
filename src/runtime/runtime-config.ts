import type { NextApiResponse } from "next";
import { clientEnvNames } from "../env.schema";

/** Public client settings read from a process environment at request time, not build time. */
export function readRuntimeClientConfig(
  environment: Record<string, string | undefined>,
): Record<string, string> {
  const config: Record<string, string> = {};
  for (const name of clientEnvNames) {
    const value = environment[name] ?? environment[`NEXT_PUBLIC_${name}`];
    if (value?.trim()) config[name] = value;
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
