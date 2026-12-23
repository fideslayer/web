import { issueRegistryToken } from "../generated/auth-service-client";

// Scoped registry access for the active workspace. The token audience is the registry URL to call,
// so the web never stores a registry URL of its own (auth-service workspace record is the source).

type UserTokenProvider = () => Promise<string | null>;
export type RegistryAccess = { baseUrl: string; token: string | null };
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

export function setRegistryUserTokenProvider(
  provider: UserTokenProvider | null,
): void {
  userTokenProvider = provider;
  generation += 1;
  cached = null;
  pending = null;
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
  generation += 1;
  cached = null;
  pending = null;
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
const SAME_ORIGIN_ACCESS: RegistryAccess = { baseUrl: "", token: null };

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
    throw new Error("Select a workspace before using its registry.");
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
  if (!userToken) throw new Error("Sign in to use this workspace.");
  const body = await issueRegistryToken(workspaceId, userToken);
  if (body.workspace_id !== workspaceId) {
    throw new Error("Registry access was issued for another workspace.");
  }
  const baseUrl = registryOriginFromAudience(body.audience);
  if (!Number.isFinite(body.expires_in) || body.expires_in <= 0) {
    throw new Error("Registry access was issued with an invalid lifetime.");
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

// The audience becomes the registry origin that receives the token, so it must be an absolute http(s) URL.
function registryOriginFromAudience(audience: string): string {
  let url: URL;
  try {
    url = new URL(audience);
  } catch {
    throw new Error("Registry access was issued for an invalid registry URL.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Registry access was issued for an invalid registry URL.");
  }
  return url.href.replace(/\/+$/, "");
}
