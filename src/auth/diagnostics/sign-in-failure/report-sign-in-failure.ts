import { auth0Config } from "../../config/authConfig";
import {
  clientAuthEvent,
  type TokenFailureDiagnostic,
} from "../auth0-client-diagnostic-event";

const diagnosticPath = "/api/v1/client-auth/diagnostics";

export async function reportSignInFailure(error: unknown): Promise<void> {
  if (!auth0Config) return;
  const event = clientAuthEvent(diagnosticOf(error), auth0Config.domain);
  await fetch(diagnosticPath, {
    method: "POST",
    credentials: "omit",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
  }).catch(() => undefined);
}

function diagnosticOf(error: unknown): TokenFailureDiagnostic {
  return {
    error:
      textProperty(error, "error") ??
      textProperty(error, "code") ??
      (error instanceof TypeError ? "network_error" : undefined),
    name: textProperty(error, "name"),
    statusCode: numberProperty(error, "statusCode"),
  };
}

function property(error: unknown, key: string): unknown {
  if (error === null || typeof error !== "object") return undefined;
  return Object.getOwnPropertyDescriptor(error, key)?.value;
}
function textProperty(error: unknown, key: string): string | undefined {
  const value = property(error, key);
  return typeof value === "string" ? value : undefined;
}
function numberProperty(error: unknown, key: string): number | undefined {
  const value = property(error, key);
  return typeof value === "number" ? value : undefined;
}
