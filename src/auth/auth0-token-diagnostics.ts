type Auth0ErrorLike = {
  code?: unknown;
  description?: unknown;
  error?: unknown;
  error_description?: unknown;
  message?: unknown;
  name?: unknown;
  requestId?: unknown;
  request_id?: unknown;
  statusCode?: unknown;
};

export type Auth0TokenFailureDiagnostic = {
  code?: string;
  description?: string;
  error?: string;
  name?: string;
  requestId?: string;
  statusCode?: number;
};

import { auth0Config } from "./authConfig";
import { clientAuthEvent } from "./auth0-client-diagnostic-event";

const diagnosticEndpoint = "/api/v1/client-auth/diagnostics";
const maxDiagnosticTextLength = 512;
const suppressedFailureKeys = new Set<string>();

export function clearAuth0TokenFailureSuppression(): void {
  suppressedFailureKeys.clear();
}

export function auth0TokenFailureDiagnostic(
  error: unknown,
): Auth0TokenFailureDiagnostic {
  const providerError = asAuth0Error(error);
  const diagnostic: Auth0TokenFailureDiagnostic = {};

  setNumber(diagnostic, "statusCode", providerError.statusCode);
  setText(diagnostic, "error", providerError.error);
  setText(diagnostic, "code", providerError.code);
  setText(
    diagnostic,
    "description",
    providerError.description ??
      providerError.error_description ??
      providerError.message,
  );
  setText(diagnostic, "name", providerError.name);
  setText(
    diagnostic,
    "requestId",
    providerError.requestId ?? providerError.request_id,
  );

  return diagnostic;
}

export async function reportAuth0TokenFailure(
  diagnostic: Auth0TokenFailureDiagnostic,
): Promise<void> {
  const auth0Domain = auth0Config?.domain ?? "unknown.invalid";
  const event = clientAuthEvent(diagnostic, auth0Domain);
  const suppressionKey = `${auth0Domain}:${event.failure}`;
  if (
    event.failure === "consent_required" &&
    suppressedFailureKeys.has(suppressionKey)
  ) {
    return;
  }
  if (event.failure === "consent_required") {
    suppressedFailureKeys.add(suppressionKey);
  }

  console.error("Auth0 token acquisition failed", diagnostic);

  try {
    await fetch(diagnosticEndpoint, {
      body: JSON.stringify(event),
      credentials: "omit",
      headers: { "content-type": "application/json" },
      keepalive: true,
      method: "POST",
    });
  } catch {
    // Token acquisition has already failed; diagnostics must never affect recovery.
  }
}

function asAuth0Error(error: unknown): Auth0ErrorLike {
  if (error === null || typeof error !== "object") return {};

  return {
    code: readErrorProperty(error, "code"),
    description: readErrorProperty(error, "description"),
    error: readErrorProperty(error, "error"),
    error_description: readErrorProperty(error, "error_description"),
    message:
      error instanceof Error
        ? error.message
        : readErrorProperty(error, "message"),
    name:
      error instanceof Error ? error.name : readErrorProperty(error, "name"),
    requestId: readErrorProperty(error, "requestId"),
    request_id: readErrorProperty(error, "request_id"),
    statusCode: readErrorProperty(error, "statusCode"),
  };
}

function readErrorProperty(error: object, key: string): unknown {
  return Object.getOwnPropertyDescriptor(error, key)?.value;
}

function setNumber(
  diagnostic: Auth0TokenFailureDiagnostic,
  key: "statusCode",
  value: unknown,
): void {
  if (typeof value === "number" && Number.isInteger(value)) {
    diagnostic[key] = value;
  }
}

function setText(
  diagnostic: Auth0TokenFailureDiagnostic,
  key: Exclude<keyof Auth0TokenFailureDiagnostic, "statusCode">,
  value: unknown,
): void {
  if (typeof value !== "string" || !value.trim()) return;
  diagnostic[key] = redactProviderText(value);
}

function redactProviderText(value: string): string {
  return value
    .replace(/(?:https?:)?\/\/[^\s"'<>]+/gi, "[redacted-url]")
    .replace(
      /\b(?<credentialName>access_token|id_token|refresh_token|token|code)\s*[=:]\s*[^\s,;&"']+/gi,
      "$<credentialName>=[redacted]",
    )
    .replace(/\bBearer\s+[^\s,;&"']+/gi, "Bearer [redacted]")
    .replace(/\beyJ[a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9_-]+){2,}\b/g, "[redacted]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxDiagnosticTextLength);
}
