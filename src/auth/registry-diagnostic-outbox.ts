import {
  currentRegistryAccess,
  onRegistryAccessMinted,
} from "../registry-access";

// Diagnostics that fire before any registry token exists wait here. The next token mint sends them.
// Bounded, in memory only, and never holds a token: each entry is the sanitized event body.
const MAX_QUEUED = 16;
const queued: { path: string; body: string }[] = [];

export function clearRegistryDiagnosticOutbox(): void {
  queued.length = 0;
}

let subscribed = false;

export function sendRegistryDiagnostic(path: string, body: unknown): void {
  const access = currentRegistryAccess();
  const serialized = JSON.stringify(body);
  if (!access) {
    if (queued.length < MAX_QUEUED) queued.push({ path, body: serialized });
    else console.warn("Auth diagnostic dropped: outbox full");
    // Subscribed on first use, so the flush runs once a token is minted.
    if (!subscribed) {
      subscribed = true;
      onRegistryAccessMinted(flush);
    }
    return;
  }
  void post(access, path, serialized);
}

function flush(): void {
  const access = currentRegistryAccess();
  if (!access) return;
  for (const item of queued.splice(0)) void post(access, item.path, item.body);
}

async function post(
  access: { baseUrl: string; token: string },
  path: string,
  body: string,
): Promise<void> {
  try {
    await fetch(`${access.baseUrl}${path}`, {
      body,
      credentials: "omit",
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${access.token}`,
      },
      keepalive: true,
      method: "POST",
    });
  } catch {
    // Diagnostics must never affect recovery or recursively acquire failed tokens.
  }
}
