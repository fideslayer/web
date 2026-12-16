import { z } from "zod";

// Scoped registry access for the active workspace. The token audience is the registry URL to call,
// so the web never stores a registry URL of its own (auth-service workspace record is the source).
// shortcut: hand-written token call until auth-service#259 annotates the registry-token path; then use the generated client.
const registryTokenResponse = z.object({
  access_token: z.string().min(1),
  audience: z.string().url(),
  expires_in: z.number().positive(),
  workspace_id: z.string().min(1),
});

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
  const authServiceBaseUrl =
    (globalThis as { __AUTH_SERVICE_BASE_URL__?: string })
      .__AUTH_SERVICE_BASE_URL__ ?? "";
  const response = await fetch(
    `${authServiceBaseUrl}/auth/v1/workspaces/${encodeURIComponent(workspaceId)}/registry-token`,
    { method: "POST", headers: { authorization: `Bearer ${userToken}` } },
  );
  if (!response.ok) {
    throw new Error(
      `Unable to get registry access: HTTP ${String(response.status)}`,
    );
  }
  const body = registryTokenResponse.parse(await response.json());
  if (body.workspace_id !== workspaceId) {
    throw new Error("Registry access was issued for another workspace.");
  }
  const access: CachedAccess = {
    baseUrl: body.audience,
    expiresAtMs: Date.now() + body.expires_in * 1000,
    token: body.access_token,
    workspaceId,
  };
  if (activeWorkspaceId === workspaceId) cached = access;
  return access;
}
