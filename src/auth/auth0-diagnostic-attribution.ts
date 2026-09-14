import type { ClientAuthEvent } from "./auth0-client-diagnostic-event";

type TokenProvider = () => Promise<string>;
let tokenProvider: TokenProvider | null = null;
const pending: ClientAuthEvent[] = [];

// Assistant acquisition can fail before the API provider is ready. Bound that queue;
// never acquire a token for telemetry until ordinary API authentication succeeds.
export function setDiagnosticAccessTokenProvider(
  provider: TokenProvider | null,
) {
  tokenProvider = provider;
  const events = pending.splice(0);
  if (provider)
    for (const event of events) void sendAttribution(event, provider);
}

export function attributeClientAuthEvent(event: ClientAuthEvent) {
  if (tokenProvider) void sendAttribution(event, tokenProvider);
  else if (pending.length < 16) pending.push(event);
}

async function sendAttribution(
  event: ClientAuthEvent,
  provider: TokenProvider,
) {
  try {
    const token = await provider();
    if (!token || provider !== tokenProvider) return;
    await fetch("/api/v1/client-auth/diagnostics/attributed", {
      body: JSON.stringify(event),
      credentials: "omit",
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      keepalive: true,
      method: "POST",
    });
  } catch {
    // Best effort only: no recursive diagnostic requests or auth recovery changes.
  }
}
