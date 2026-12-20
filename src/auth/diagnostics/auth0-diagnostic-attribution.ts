import type { ClientAuthEvent } from "./auth0-client-diagnostic-event";

import {
  activeRegistryWorkspaceId,
  currentRegistryAccess,
} from "../../registry/registry-access";
import {
  clearRegistryDiagnosticOutbox,
  sendRegistryDiagnostic,
} from "../../registry/registry-diagnostic-outbox";

const attributedPath = "/api/v1/client-auth/diagnostics/attributed";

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
    clearRegistryDiagnosticOutbox();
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

// Attribution sends with the scoped registry token of the active workspace, and only when its
// subject is the signed-in user. The Auth0 token from the provider is never sent to the registry.
async function sendAttribution(
  event: ClientAuthEvent,
  provider: TokenProvider,
  sessionGeneration: number,
) {
  if (provider !== tokenProvider || sessionGeneration !== generation) return;
  const access = currentRegistryAccess();
  if (!access) {
    sendRegistryDiagnostic(attributedPath, event, true);
    return;
  }
  if (
    access.workspaceId !== activeRegistryWorkspaceId() ||
    tokenSubject(access.token) !== identity
  )
    return;
  sendRegistryDiagnostic(attributedPath, event, true);
}

// The subject of a JWT payload, read without verifying: it only selects the send target.
function tokenSubject(token: string): string | undefined {
  try {
    const payload = token.split(".")[1];
    if (!payload) return undefined;
    const claims: unknown = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
    );
    if (typeof claims !== "object" || claims === null) return undefined;
    const subject = Object.getOwnPropertyDescriptor(claims, "sub")?.value;
    return typeof subject === "string" ? subject : undefined;
  } catch {
    console.warn("Registry token subject unreadable");
    return undefined;
  }
}
