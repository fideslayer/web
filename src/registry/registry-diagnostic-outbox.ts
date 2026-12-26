import {
  clearRegistryAccess,
  currentRegistryAccess,
  getRegistryAccess,
  onRegistryAccessMinted,
  type RegistryAccess,
} from "./registry-access";

// Diagnostics that fire before any registry token exists wait here. The next token mint sends them.
// Bounded, in memory only, and never holds a token: each entry is the sanitized event body.
const MAX_QUEUED = 16;
const queued: { path: string; body: string; authenticated: boolean }[] = [];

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
      queued.push({ path, body: serialized, authenticated });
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
  for (const item of queued.splice(0))
    void post(access, item.path, item.body, item.authenticated);
}

async function post(
  access: { baseUrl: string; token: string },
  path: string,
  body: string,
  authenticated: boolean,
): Promise<void> {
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

// A 401 drops the scoped token and mints a new one. A failed mint logs one fixed line with the status only:
// never the token, the user, the URL or the provider text. A sign-out (no token) is no failure and logs nothing.
export async function remintRegistryAccess(
  status: number,
): Promise<RegistryAccess | null> {
  clearRegistryAccess();
  try {
    const access = await getRegistryAccess();
    return access.token === null ? null : access;
  } catch (error) {
    // A sign-out makes the mint throw this message (registry-access.ts, no user token): no failure, no log.
    if (
      error instanceof Error &&
      error.message === "Sign in to use this workspace."
    )
      return null;
    console.error("Registry token mint after 401 failed", {
      failure: "mint",
      status,
    });
    return null;
  }
}
