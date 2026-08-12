import type { AppState } from "@auth0/auth0-react";

export function restoreAuthRedirectPath(appState?: AppState): void {
  const returnTo = appState?.returnTo;
  const safeReturnTo =
    returnTo?.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/";
  globalThis.location.replace(safeReturnTo);
}
