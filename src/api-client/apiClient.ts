import { clientEnv } from "../env";
import {
  getRegistryAccess,
  setRegistryUserTokenProvider,
} from "../registry/registry-access";
import {
  ApiError,
  NetworkError,
  parseApiErrorMessage,
  ResponseShapeError,
} from "./api-errors";

export { ApiError } from "./api-errors";

type AccessTokenProvider = () => Promise<string | null>;
type OwnTrace = { traceId: string; spanId: string };
type Attempt = { method: string; path: string; trace: OwnTrace | undefined };

const apiPathPrefix = "/api/v1";

// The user's sign-in token. It only mints registry tokens; registry calls never send it.
export function setAccessTokenProvider(provider: AccessTokenProvider | null) {
  setRegistryUserTokenProvider(provider);
}

// The fetch instrumentation adds traceparent only when tracing is on and the registry is on the page origin.
function instrumentationAddsTraceparent(baseUrl: string) {
  const pageOrigin = globalThis.location?.origin;
  if (!clientEnv.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT || !pageOrigin) {
    return false;
  }
  return new URL(baseUrl, pageOrigin).origin === pageOrigin;
}

export async function requestApi<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const { baseUrl, token } = await getRegistryAccess();
  // ponytail: a same-origin request made before tracing has loaded carries no id.
  const trace: OwnTrace | undefined = instrumentationAddsTraceparent(baseUrl)
    ? undefined
    : { traceId: randomHex(16), spanId: randomHex(8) };
  const attempt: Attempt = {
    method: init?.method ?? "GET",
    path: path.replace(/[?#].*$/, ""),
    trace,
  };
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${apiPathPrefix}${path}`, {
      ...init,
      headers: {
        "content-type": "application/json",
        ...(trace
          ? { traceparent: `00-${trace.traceId}-${trace.spanId}-01` }
          : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init?.headers,
      },
    });
  } catch (error) {
    throw requestFailure(error, attempt);
  }
  if (!response.ok) {
    const body = await response.text();
    logFailure(attempt, response.status);
    throw new ApiError(
      parseApiErrorMessage(body, response.status),
      response.status,
      body,
      trace?.traceId,
    );
  }
  if (response.status === 204) return undefined!;
  try {
    const body: T = await response.json();
    return body;
  } catch (error) {
    throw bodyFailure(error, attempt, response.status);
  }
}

// An AbortError is the caller cancelling. It passes through unchanged and is not logged.
function requestFailure(error: unknown, attempt: Attempt) {
  if (isAbort(error)) return error;
  logFailure(attempt, null, error);
  return new NetworkError(messageOf(error), attempt.trace?.traceId, error);
}

function bodyFailure(error: unknown, attempt: Attempt, status: number) {
  if (isAbort(error)) return error;
  logFailure(attempt, status, error);
  return new ResponseShapeError(
    "registry response body could not be read",
    attempt.trace?.traceId,
    error,
  );
}

function isAbort(error: unknown) {
  return error instanceof Error && error.name === "AbortError";
}

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

function randomHex(bytes: number) {
  const values = crypto.getRandomValues(new Uint8Array(bytes));
  return Array.from(values, (value) =>
    value.toString(16).padStart(2, "0"),
  ).join("");
}

// Logs no URL, query, body, token or error message. A 4xx is a warning; anything else is an error.
function logFailure(attempt: Attempt, status: number | null, error?: unknown) {
  const fields = {
    method: attempt.method,
    path: attempt.path,
    status,
    trace_id: attempt.trace?.traceId ?? null,
    span_id: attempt.trace?.spanId ?? null,
    ...(error === undefined
      ? {}
      : { error: error instanceof Error ? error.name : "unknown" }),
  };
  if (status !== null && status >= 400 && status < 500) {
    console.warn("registry request failed", fields);
  } else {
    console.error("registry request failed", fields);
  }
}
