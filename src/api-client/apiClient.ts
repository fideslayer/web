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
  const { baseUrl, token } = await getRegistryAccess();
  const workspaceAtStart = activeRegistryWorkspaceId();
  const response = await fetch(`${baseUrl}${apiPathPrefix}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  // A rejected scoped token (revoked, or the workspace membership changed) is dropped; the call retries once with a new one.
  // After a workspace switch the 401 belongs to the old registry: no retry, and the new workspace's token stays.
  if (
    response.status === 401 &&
    token &&
    canRetry &&
    activeRegistryWorkspaceId() === workspaceAtStart
  ) {
    clearRegistryAccess();
    // If a new token cannot be minted, the original 401 is reported below, as before.
    const reminted = await getRegistryAccess().then(
      () => true,
      (error: unknown) => {
        logRegistryMintFailure(error);
        return false;
      },
    );
    if (reminted) {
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
