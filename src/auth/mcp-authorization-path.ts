export function isMcpAuthorizationPath(): boolean {
  return globalThis.location.pathname === "/oauth/mcp/authorize";
}
