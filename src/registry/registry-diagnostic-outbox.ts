import {
  activeRegistryWorkspaceId,
  currentRegistryAccess,
  onRegistryAccessMinted,
} from "./registry-access";

// Diagnostics that fire before any registry token exists wait here. The next token mint sends them.
// Bounded, in memory only, and never holds a token: each entry is the sanitized event body.
// Each entry also records the workspace it was raised for.
const MAX_QUEUED = 16;
const queued: {
  path: string;
  body: string;
  authenticated: boolean;
  workspaceId: string | null;
}[] = [];

export function clearRegistryDiagnosticOutbox(): void {
  queued.length = 0;
}

let subscribed = false;

// The credential-free diagnostics path rejects any Authorization header with 400, so only the
// separately authenticated attribution path sends the scoped token.
export function sendRegistryDiagnostic(
  path: string,
  body: unknown,
  authenticated = false,
): void {
  const access = currentRegistryAccess();
  const serialized = JSON.stringify(body);
  if (!access) {
    if (queued.length < MAX_QUEUED)
      queued.push({
        path,
        body: serialized,
        authenticated,
        workspaceId: activeRegistryWorkspaceId(),
      });
    else console.warn("Auth diagnostic dropped: outbox full");
    // Subscribed on first use, so the flush runs once a token is minted.
    if (!subscribed) {
      subscribed = true;
      onRegistryAccessMinted(flush);
    }
    return;
  }
  void post(access, path, serialized, authenticated);
}

function flush(): void {
  const access = currentRegistryAccess();
  if (!access) return;
  for (const item of queued.splice(0)) {
    // An attributed event goes only with a token for the workspace it was raised in. Identity
    // changes clear the outbox (setDiagnosticIdentity), so the signed-in user cannot change here.
    if (item.authenticated && item.workspaceId !== access.workspaceId) continue;
    void post(access, item.path, item.body, item.authenticated);
  }
}

async function post(
  access: { baseUrl: string; token: string },
  path: string,
  body: string,
  authenticated: boolean,
): Promise<void> {
  // Diagnostics go only to the registry origin from the token audience. An empty base URL would
  // make a relative request to this web app, which no longer proxies /api.
  if (!access.baseUrl) return;
  try {
    const response = await fetch(`${access.baseUrl}${path}`, {
      body,
      credentials: "omit",
      headers: {
        "content-type": "application/json",
        ...(authenticated ? { Authorization: `Bearer ${access.token}` } : {}),
      },
      keepalive: true,
      method: "POST",
    });
    if (!response.ok)
      console.warn("Auth diagnostic rejected", { status: response.status });
  } catch {
    // Best effort: a failed report must never affect recovery or recursively report itself (status only, no error text).
    console.warn("Auth diagnostic not sent");
  }
}
