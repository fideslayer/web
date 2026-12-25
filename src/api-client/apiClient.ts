import {
  activeRegistryWorkspaceId,
  clearRegistryAccess,
  getRegistryAccess,
  setRegistryUserTokenProvider,
} from "../registry/registry-access";
import { logRegistryMintFailure } from "../auth/diagnostics/auth0-token-diagnostics";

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

export async function requestApi<T>(
  path: string,
  init?: RequestInit,
  canRetry = true,
): Promise<T> {
  const { baseUrl, token, workspaceId } = await getRegistryAccess();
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
    clearRegistryAccess();
    // If no new token can be minted (sign-out included), the original 401 is reported below, as before.
    const reminted = await getRegistryAccess().then(
      (access) => access.token !== null,
      (error: unknown) => {
        logRegistryMintFailure(error);
        return false;
      },
    );
    // The retry reads the active workspace with no await in between: it must still be the one whose token was sent.
    if (reminted && activeRegistryWorkspaceId() === workspaceId) {
      void response.body?.cancel();
      return requestApi<T>(path, init, false);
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
