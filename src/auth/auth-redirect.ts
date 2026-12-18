import type { AuthAppState } from "./session/auth-session-types";

export function restoreAuthRedirectPath(appState?: AuthAppState): void {
  const returnTo = appState?.returnTo;
  const safeReturnTo =
    returnTo?.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/";
  globalThis.location.replace(safeReturnTo);
}
