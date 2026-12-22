import { clientEnv } from "../env";
import {
  getRegistryAccess,
  setRegistryUserTokenProvider,
} from "../registry/registry-access";

type AccessTokenProvider = () => Promise<string | null>;

const apiPathPrefix = "/api/v1";

// A registry call that answered with an HTTP error. Keeps the status, the raw body and the trace id.
export class ApiError extends Error {
  readonly status: number;
  readonly body: string;
  readonly traceId: string | undefined;

  constructor(message: string, status: number, body: string, traceId?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
    this.traceId = traceId;
  }
}

// The user's sign-in token. It only mints registry tokens; registry calls never send it.
export function setAccessTokenProvider(provider: AccessTokenProvider | null) {
  setRegistryUserTokenProvider(provider);
}

export async function requestApi<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const { baseUrl, token } = await getRegistryAccess();
  const method = init?.method ?? "GET";
  // With browser tracing on, the fetch instrumentation adds traceparent and its id is not known here.
  const traceId = clientEnv.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT
    ? undefined
    : randomHex(16);
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${apiPathPrefix}${path}`, {
      ...init,
      headers: {
        "content-type": "application/json",
        ...(traceId ? { traceparent: `00-${traceId}-${randomHex(8)}-01` } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init?.headers,
      },
    });
  } catch (error) {
    if (!(error instanceof Error && error.name === "AbortError")) {
      logFailure(method, null, traceId);
    }
    throw error;
  }
  if (!response.ok) {
    const body = await response.text();
    logFailure(method, response.status, traceId);
    throw new ApiError(
      parseApiErrorMessage(body, response.status),
      response.status,
      body,
      traceId,
    );
  }
  if (response.status === 204) return undefined!;
  const body: T = await response.json();
  return body;
}

function randomHex(bytes: number) {
  const values = crypto.getRandomValues(new Uint8Array(bytes));
  return Array.from(values, (value) =>
    value.toString(16).padStart(2, "0"),
  ).join("");
}

// Logs no URL, body or token. A 4xx is a warning; a 5xx or a network failure (status null) is an error.
function logFailure(
  method: string,
  status: number | null,
  traceId: string | undefined,
) {
  const fields = { method, status, trace_id: traceId ?? null };
  if (status === null || status >= 500) {
    console.error("registry request failed", fields);
  } else {
    console.warn("registry request failed", fields);
  }
}

function parseApiErrorMessage(body: string, status: number) {
  if (!body) return `API request failed: HTTP ${status}`;
  try {
    const parsed: { error?: unknown } = JSON.parse(body);
    if (typeof parsed.error === "string" && parsed.error.trim()) {
      return parsed.error.replace(/^bad request: /, "");
    }
  } catch {
    return body;
  }
  return body;
}
