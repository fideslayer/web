import {
  activeRegistryWorkspaceId,
  getRegistryAccess,
  setRegistryUserTokenProvider,
} from "../registry/registry-access";
import { remintRegistryAccess } from "../registry/registry-diagnostic-outbox";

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
}

// The user's sign-in token. It only mints registry tokens; registry calls never send it.
export function setAccessTokenProvider(provider: AccessTokenProvider | null) {
  setRegistryUserTokenProvider(provider);
}

export function requestApi<T>(path: string, init?: RequestInit): Promise<T> {
  return requestWithRetry<T>(path, init, true);
}

async function requestWithRetry<T>(
  path: string,
  init: RequestInit | undefined,
  canRetry: boolean,
): Promise<T> {
  // A cancelled query stops waiting for a workspace, so it does not hold the call for the full wait limit.
  const { baseUrl, token, workspaceId } = await getRegistryAccess({
    signal: init?.signal ?? undefined,
  });
  const response = await fetch(`${baseUrl}${apiPathPrefix}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  // A rejected scoped token (revoked, or the workspace membership changed) is dropped; the call retries once with a new one.
  // The retry needs the workspace whose token was sent: after a switch the 401 stands and the new workspace's token stays.
  // Only a body that can be sent again is retried.
  const replayable = init?.body == null || typeof init.body === "string";
  if (
    response.status === 401 &&
    token &&
    canRetry &&
    replayable &&
    activeRegistryWorkspaceId() === workspaceId
  ) {
    // A sign-out or a failed mint keeps the original 401, reported below.
    const reminted = await remintRegistryAccess(
      response.status,
      await response.clone().text(),
    );
    // The retry reads the active workspace with no await in between: it must still be the one whose token was sent.
    if (reminted && activeRegistryWorkspaceId() === workspaceId) {
      void response.body?.cancel();
      return requestWithRetry<T>(path, init, false);
    }
  }
  if (!response.ok) {
    const body = await response.text();
    throw new ApiError(
      parseApiErrorMessage(body, response.status),
      response.status,
      body,
    );
  }
  if (response.status === 204) return undefined!;
  const body: T = await response.json();
  return body;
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
