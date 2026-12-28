import { issueRegistryToken } from "../generated/auth-service-client";
import * as errors from "./errors/registry-errors";
import { registryOriginFromAudience } from "../api-client/registry-origin";
export { RegistrySignedOutError } from "./errors/registry-errors";
// Scoped registry access for the active workspace. The token audience is the registry URL to call,
// so the web never stores a registry URL of its own (auth-service workspace record is the source).

type UserTokenProvider = () => Promise<string | null>;
// workspaceId is the workspace whose token is returned: a retry must not cross to another workspace.
export type RegistryAccess = {
  baseUrl: string;
  token: string | null;
  workspaceId: string | null;
};
type CachedAccess = { baseUrl: string; token: string } & {
  workspaceId: string;
  expiresAtMs: number;
};

const REFRESH_MARGIN_MS = 60_000;
// Pages ask for data while the workspace list still loads. Waiting avoids the query retry backoff.
const WORKSPACE_WAIT_MS = 10_000;
const workspaceWaiters = new Set<() => void>();
let workspaceUnavailable = false;

let userTokenProvider: UserTokenProvider | null = null;
let activeWorkspaceId: string | null = null;
let cached: CachedAccess | null = null;
let pending: Promise<CachedAccess> | null = null;
// Bumped when the user or the workspace changes, so a token request that started before cannot fill the cache.
let generation = 0;

// Drops the cached token, so the next call mints one. The registry calls this after a 401 before a retry.
export function clearRegistryAccess(): void {
  generation += 1;
  cached = null;
  pending = null;
}

export function setRegistryUserTokenProvider(
  provider: UserTokenProvider | null,
): void {
  userTokenProvider = provider;
  clearRegistryAccess();
}

// Returns the cached access without minting one. Best-effort diagnostics use this, so they never acquire tokens.
export function currentRegistryAccess(): {
  baseUrl: string;
  token: string;
  workspaceId: string;
} | null {
  if (!cached || cached.expiresAtMs - REFRESH_MARGIN_MS <= Date.now()) {
    return null;
  }
  return cached;
}

export function activeRegistryWorkspaceId(): string | null {
  return activeWorkspaceId;
}

// Runs once each time a token is minted, so queued diagnostics can flush.
const mintListeners = new Set<() => void>();
export function onRegistryAccessMinted(listener: () => void): void {
  mintListeners.add(listener);
}

// Switching workspace drops the cached token, so the next call mints one for the new workspace.
export function setActiveRegistryWorkspace(workspaceId: string | null): void {
  if (workspaceId === activeWorkspaceId) return;
  activeWorkspaceId = workspaceId;
  clearRegistryAccess();
  if (workspaceId) endWorkspaceWait();
}

export function setRegistryWorkspaceUnavailable(unavailable: boolean): void {
  workspaceUnavailable = unavailable;
  if (unavailable) endWorkspaceWait();
}

function endWorkspaceWait(): void {
  for (const resume of workspaceWaiters) resume();
  workspaceWaiters.clear();
}

// Without a user token provider (development auth bypass) the same-origin registry proxy is used, unauthenticated.
const SAME_ORIGIN_ACCESS: RegistryAccess = {
  baseUrl: "",
  token: null,
  workspaceId: null,
};

export async function getRegistryAccess(): Promise<RegistryAccess> {
  if (!userTokenProvider) return SAME_ORIGIN_ACCESS;
  if (!activeWorkspaceId && !workspaceUnavailable) {
    // A stalled list must not hang the call. After the limit, calls fail at once, as with no list.
    const limit = setTimeout(
      setRegistryWorkspaceUnavailable,
      WORKSPACE_WAIT_MS,
      true,
    );
    await new Promise<void>((resume) => workspaceWaiters.add(resume));
    clearTimeout(limit);
  }
  const workspaceId = activeWorkspaceId;
  if (!workspaceId)
    throw new errors.NoWorkspaceError("Select a workspace first.");
  if (cached?.workspaceId === workspaceId && cached.expiresAtMs > Date.now()) {
    return cached;
  }
  // Concurrent callers share one mint request.
  if (pending) return pending;
  const mint: Promise<CachedAccess> = mintRegistryToken(workspaceId).finally(
    () => {
      if (pending === mint) pending = null;
    },
  );
  pending = mint;
  return mint;
}
async function mintRegistryToken(workspaceId: string): Promise<CachedAccess> {
  const startedAt = generation;
  const userToken = await userTokenProvider?.();
  if (!userToken)
    throw new errors.RegistrySignedOutError("Sign in to use this workspace.");
  const body = await issueRegistryToken(workspaceId, userToken);
  if (body.workspace_id !== workspaceId) {
    throw new errors.RegistryAccessError("Access is for another workspace.");
  }
  const baseUrl = registryOriginFromAudience(body.audience);
  if (!Number.isFinite(body.expires_in) || body.expires_in <= 0) {
    throw new errors.RegistryAccessError("Access has an invalid lifetime.");
  }
  const access: CachedAccess = {
    baseUrl,
    // Refresh early, but never let the margin swallow a short-lived token (half its life at most).
    expiresAtMs:
      Date.now() +
      body.expires_in * 1000 -
      Math.min(REFRESH_MARGIN_MS, body.expires_in * 500),
    token: body.access_token,
    workspaceId,
  };
  if (generation === startedAt) {
    cached = access;
    for (const listener of mintListeners) listener();
  }
  return access;
}
