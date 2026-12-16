import { auth0Config } from "./authConfig";
import { currentRegistryAccess } from "../registry-access";
import { attributeClientAuthEvent } from "./auth0-diagnostic-attribution";
import {
  clientAuthEvent,
  type TokenFailureDiagnostic,
  type TokenPurpose,
} from "./auth0-client-diagnostic-event";

export type Auth0TokenFailureDiagnostic = TokenFailureDiagnostic;
const diagnosticPath = "/api/v1/client-auth/diagnostics";
const suppressedFailureKeys = new Set<string>();

export function clearAuth0TokenFailureSuppression(): void {
  suppressedFailureKeys.clear();
}

// Provider messages and transaction IDs can contain credentials or personal data.
// Extract only a fixed classification and a bounded HTTP status, even for console logs.
export function auth0TokenFailureDiagnostic(
  error: unknown,
): Auth0TokenFailureDiagnostic {
  const event = clientAuthEvent(
    {
      error: textProperty(error, "error"),
      code: textProperty(error, "code"),
      name: textProperty(error, "name"),
      statusCode: numberProperty(error, "statusCode"),
    },
    "unknown.invalid",
  );
  return {
    error: event.failure,
    ...(event.httpStatus == null ? {} : { statusCode: event.httpStatus }),
  };
}

export async function reportAuth0TokenFailure(
  diagnostic: Auth0TokenFailureDiagnostic,
  tokenPurpose: TokenPurpose,
  sessionGeneration?: number,
): Promise<void> {
  const auth0Domain = auth0Config?.domain ?? "unknown.invalid";
  const event = {
    ...clientAuthEvent(diagnostic, auth0Domain),
    tokenPurpose,
    correlationId: newCorrelationId(),
  };
  const suppressionKey = `${auth0Domain}:${tokenPurpose}:${event.failure}`;
  if (
    event.failure === "consent_required" &&
    suppressedFailureKeys.has(suppressionKey)
  )
    return;
  if (event.failure === "consent_required")
    suppressedFailureKeys.add(suppressionKey);
  console.error("Auth0 token acquisition failed", event);
  if (tokenPurpose === "assistant")
    attributeClientAuthEvent(event, sessionGeneration);
  // Sent to the active workspace registry; skipped when no registry access is cached yet.
  const access = currentRegistryAccess();
  if (!access) return;
  try {
    await fetch(`${access.baseUrl}${diagnosticPath}`, {
      body: JSON.stringify(event),
      credentials: "omit",
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${access.token}`,
      },
      keepalive: true,
      method: "POST",
    });
  } catch {
    // Diagnostics must never affect recovery or recursively acquire failed tokens.
  }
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
function newCorrelationId(): string | undefined {
  try {
    return globalThis.crypto.randomUUID();
  } catch {
    return undefined;
  }
}
