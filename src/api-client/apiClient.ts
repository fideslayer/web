import {
  getRegistryAccess,
  setRegistryUserTokenProvider,
} from "../registry/registry-access";

type AccessTokenProvider = () => Promise<string | null>;

const apiPathPrefix = "/api/v1";

// A registry call that answered with an HTTP error. Keeps the status and the raw body.
export class ApiError extends Error {
  readonly status: number;
  readonly body: string;

  constructor(message: string, status: number, body: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }

  get traceId() {
    return parseApiError(this.body, this.status).traceId;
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
  const response = await fetch(`${baseUrl}${apiPathPrefix}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) {
    const body = await response.text();
    throw new ApiError(
      parseApiError(body, response.status).message,
      response.status,
      body,
    );
  }
  if (response.status === 204) return undefined!;
  const body: T = await response.json();
  return body;
}

// The one reader of an error body. trace_id is optional: older registries send none.
export function parseApiError(
  body: string,
  status: number,
): { message: string; traceId: string | undefined; reason: unknown } {
  let message = body || `API request failed: HTTP ${status}`;
  let traceId: string | undefined;
  let reason: unknown;
  try {
    const parsed: {
      error?: unknown;
      trace_id?: unknown;
      reason?: unknown;
    } | null = JSON.parse(body);
    if (typeof parsed?.error === "string" && parsed.error.trim()) {
      message = parsed.error.replace(/^bad request: /, "");
    }
    if (typeof parsed?.trace_id === "string" && parsed.trace_id) {
      traceId = parsed.trace_id;
    }
    reason = parsed?.reason;
  } catch {
    // Not JSON: the body stays the message.
  }
  return { message, traceId, reason };
}
