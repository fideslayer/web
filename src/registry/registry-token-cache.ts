import { REFRESH_MARGIN_MS, requestRegistryToken } from "./registry-token";

type UserTokenProvider = () => Promise<string | null>;
export type CachedAccess = {
  baseUrl: string;
  expiresAtMs: number;
  token: string;
  workspaceId: string;
};

let cached: CachedAccess | null = null;
let pending: Promise<CachedAccess> | null = null;
// Bumped when the user or the workspace changes, so a token request that started before cannot fill the cache.
let generation = 0;

// Runs once each time a token is minted, so queued diagnostics can flush.
const mintListeners = new Set<() => void>();
export function onRegistryAccessMinted(listener: () => void): void {
  mintListeners.add(listener);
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

/** Drops the cached token and any mint in flight, so the next call mints for the new user or workspace. */
export function dropRegistryTokens(): void {
  generation += 1;
  cached = null;
  pending = null;
}

/** Returns the cached access for the workspace while it is still fresh, otherwise null. */
export function freshRegistryAccess(workspaceId: string): CachedAccess | null {
  return cached?.workspaceId === workspaceId && cached.expiresAtMs > Date.now()
    ? cached
    : null;
}

// Concurrent callers share one mint request.
export function mintRegistryAccess(
  workspaceId: string,
  provider: UserTokenProvider,
): Promise<CachedAccess> {
  return pending ?? startMint(workspaceId, provider);
}

function startMint(
  workspaceId: string,
  provider: UserTokenProvider,
): Promise<CachedAccess> {
  const mint: Promise<CachedAccess> = mintToken(workspaceId, provider).finally(
    () => {
      if (pending === mint) pending = null;
    },
  );
  pending = mint;
  return mint;
}

async function mintToken(
  workspaceId: string,
  provider: UserTokenProvider,
): Promise<CachedAccess> {
  const startedAt = generation;
  const access: CachedAccess = {
    ...(await requestRegistryToken(workspaceId, provider)),
    workspaceId,
  };
  if (generation === startedAt) {
    cached = access;
    for (const listener of mintListeners) listener();
  }
  return access;
}
