import { context, trace } from "@opentelemetry/api";
import { auth0Config } from "../config/authConfig";
import {
  recordSignInFailureSpan,
  SignInError,
} from "../sign-in-error/sign-in-error";
import type { paths } from "../../generated/registry-client-auth";
import { attributeClientAuthEvent } from "./auth0-diagnostic-attribution";
import { sendRegistryDiagnostic } from "../../registry/registry-diagnostic-outbox";
import {
  clientAuthEvent,
  type TokenFailureDiagnostic,
  type TokenPurpose,
} from "./auth0-client-diagnostic-event";

export type Auth0TokenFailureDiagnostic = TokenFailureDiagnostic;
const diagnosticPath: keyof paths = "/api/v1/client-auth/diagnostics";
const suppressedFailureKeys = new Set<string>();

export function clearAuth0TokenFailureSuppression(): void {
  suppressedFailureKeys.clear();
}

// Provider messages and transaction IDs can contain credentials or personal data.
// Extract only a fixed classification and a bounded HTTP status, even for console logs.
export function auth0TokenFailureDiagnostic(
  error: unknown,
): Auth0TokenFailureDiagnostic {
  const event = clientAuthEvent(errorProperties(error), "unknown.invalid");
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
  // Sent to the active workspace registry. Without a cached token, it waits in the outbox.
  sendRegistryDiagnostic(diagnosticPath, event);
}

// Sign-in failures happen before a registry token exists, and the page can navigate away, so the
// report is posted at once, with no credentials, instead of waiting in the outbox.
export async function reportSignInFailure(error: unknown): Promise<void> {
  const event = {
    ...clientAuthEvent(
      errorProperties(error),
      auth0Config?.domain ?? "unknown.invalid",
    ),
    correlationId: newCorrelationId(),
  };
  const { span, traceId, spanId } = recordSignInFailureSpan(
    event,
    diagnosticPath,
  );
  const ids = { correlationId: event.correlationId, traceId };
  // Fixed words only, as for tokens: never the SDK state, a raw provider code or an error message.
  const signInError = error instanceof SignInError ? error : undefined;
  const cause = signInError?.cause;
  console.error("Sign-in failed", {
    ...event,
    ...ids,
    spanId,
    reason: signInError?.reason,
    cause: cause instanceof Error ? cause.name : undefined,
  });
  if (!auth0Config) return;
  try {
    const request: RequestInit = {
      method: "POST",
      credentials: "omit",
      keepalive: true,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(event),
    };
    // The span's context gives the request the traceparent of the logged trace id.
    const response = await context.with(
      trace.setSpan(context.active(), span),
      () => fetch(diagnosticPath, request),
    );
    if (!response.ok)
      console.warn("Auth diagnostic rejected", {
        ...ids,
        status: response.status,
      });
  } catch {
    console.warn("Auth diagnostic not sent", ids);
  }
}

function errorProperties(error: unknown) {
  return {
    error: textProperty(error, "error"),
    code: textProperty(error, "code"),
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
function newCorrelationId(): string | undefined {
  try {
    return globalThis.crypto.randomUUID();
  } catch {
    return undefined;
  }
}
