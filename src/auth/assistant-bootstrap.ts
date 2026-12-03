import { auth0TokenFailureDiagnostic } from "./auth0-token-diagnostics";
import { translate } from "../i18n";

const storageKey = "fideslayer.assistant.authorization-attempt";

// Persist before redirect: callbacks, remounts and denied consent must not loop.
// If session storage is unavailable, leave the explicit reconnect action available.
export function claimAssistantBootstrap(
  error: unknown,
  userId: string | undefined,
  audience: string | undefined,
  explicit = false,
): boolean {
  const diagnostic = auth0TokenFailureDiagnostic(error);
  if (
    (!explicit && diagnostic.error !== "consent_required") ||
    !userId ||
    !audience
  ) {
    return false;
  }
  try {
    const key = `${storageKey}:${JSON.stringify([userId, audience])}`;
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, "attempted");
    return true;
  } catch {
    return false;
  }
}

export function markAssistantDenied(userId: string, audience: string) {
  try {
    sessionStorage.setItem(
      `${storageKey}:${JSON.stringify([userId, audience])}`,
      "denied",
    );
  } catch {
    // Bootstrap also fails closed when storage is unavailable.
  }
}

export function assistantDenialError(userId?: string, audience?: string) {
  try {
    if (
      sessionStorage.getItem(
        `${storageKey}:${JSON.stringify([userId, audience])}`,
      ) === "denied"
    )
      return Object.assign(new Error(translate("agent.auth.errorDenied")), {
        error: "access_denied",
      });
  } catch {
    return null;
  }
  return null;
}
