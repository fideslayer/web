export function isAuthCallbackPath(pathname = globalThis.location.pathname) {
  return pathname === "/callback" || pathname === "/auth/callback";
}
