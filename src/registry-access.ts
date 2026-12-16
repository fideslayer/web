import { issueRegistryToken } from "./generated/auth-service-client";

// Scoped registry access for the active workspace. The token audience is the registry URL to call,
// so the web never stores a registry URL of its own (auth-service workspace record is the source).

type UserTokenProvider = () => Promise<string | null>;
export type RegistryAccess = { baseUrl: string; token: string };
type CachedAccess = RegistryAccess & {
  workspaceId: string;
  expiresAtMs: number;
};

const REFRESH_MARGIN_MS = 60_000;

let userTokenProvider: UserTokenProvider | null = null;
let activeWorkspaceId: string | null = null;
let cached: CachedAccess | null = null;
let pending: Promise<CachedAccess> | null = null;

export function setRegistryUserTokenProvider(
  provider: UserTokenProvider | null,
): void {
  userTokenProvider = provider;
  cached = null;
  pending = null;
}

// Returns the cached access without minting one. Best-effort diagnostics use this, so they never acquire tokens.
export function currentRegistryAccess():
  (RegistryAccess & { workspaceId: string }) | null {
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
  cached = null;
  pending = null;
}

export async function getRegistryAccess(): Promise<RegistryAccess> {
  const workspaceId = activeWorkspaceId;
  if (!workspaceId)
    throw new Error("Select a workspace before using its registry.");
  if (
    cached?.workspaceId === workspaceId &&
    cached.expiresAtMs - REFRESH_MARGIN_MS > Date.now()
  ) {
    return cached;
  }
  pending ??= mintRegistryToken(workspaceId).finally(() => {
    pending = null;
  });
  return pending;
}

async function mintRegistryToken(workspaceId: string): Promise<CachedAccess> {
  const userToken = await userTokenProvider?.();
  if (!userToken) throw new Error("Sign in to use this workspace.");
  const body = await issueRegistryToken(workspaceId, userToken);
  if (body.workspace_id !== workspaceId) {
    throw new Error("Registry access was issued for another workspace.");
  }
  const access: CachedAccess = {
    baseUrl: body.audience,
    expiresAtMs: Date.now() + body.expires_in * 1000,
    token: body.access_token,
    workspaceId,
  };
  if (activeWorkspaceId === workspaceId) {
    cached = access;
    for (const listener of mintListeners) listener();
  }
  return access;
}
