import type { ClientAuthEvent } from "./auth0-client-diagnostic-event";

import { currentRegistryAccess } from "../registry-access";

type TokenProvider = () => Promise<string>;
let tokenProvider: TokenProvider | null = null;
let identity: string | undefined;
let generation = 0;

// Identity is local lifecycle state only; it never enters an event or request.
export function setDiagnosticIdentity(nextIdentity: string | undefined) {
  if (identity !== nextIdentity) {
    identity = nextIdentity;
    generation += 1;
    tokenProvider = null;
    pending.length = 0;
  }
  return generation;
}
const pending: ClientAuthEvent[] = [];

// Assistant acquisition can fail before the API provider is ready. Bound that queue;
// never acquire a token for telemetry until ordinary API authentication succeeds.
export function setDiagnosticAccessTokenProvider(
  provider: TokenProvider | null,
  sessionGeneration = generation,
) {
  if (!provider) {
    identity = undefined;
    generation += 1;
    pending.length = 0;
  } else if (!identity || sessionGeneration !== generation) return;
  tokenProvider = provider;
  const events = pending.splice(0);
  if (provider)
    for (const event of events)
      void sendAttribution(event, provider, generation);
}

export function diagnosticSessionGeneration() {
  return generation;
}

export function attributeClientAuthEvent(
  event: ClientAuthEvent,
  eventGeneration = generation,
) {
  if (!identity || eventGeneration !== generation) return;
  if (tokenProvider) void sendAttribution(event, tokenProvider, generation);
  else if (pending.length < 16) pending.push(event);
}

async function sendAttribution(
  event: ClientAuthEvent,
  provider: TokenProvider,
  sessionGeneration: number,
) {
  try {
    const token = await provider();
    if (
      !token ||
      provider !== tokenProvider ||
      sessionGeneration !== generation
    )
      return;
    const access = currentRegistryAccess();
    if (!access) return;
    await fetch(`${access.baseUrl}/api/v1/client-auth/diagnostics/attributed`, {
      body: JSON.stringify(event),
      credentials: "omit",
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${access.token}`,
      },
      keepalive: true,
      method: "POST",
    });
  } catch {
    // Best effort only: no recursive diagnostic requests or auth recovery changes.
  }
}
