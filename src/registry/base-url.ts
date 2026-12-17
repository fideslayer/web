// Registry origin of the active workspace. Empty means the hosted registry (same-origin /api proxy).
// shortcut: the hosted proxy goes away with the static build; the token audience will replace "" then.
let registryBaseUrl = "";

export function setRegistryBaseUrl(url: string | null | undefined): void {
  registryBaseUrl = url ?? "";
}

export function getRegistryBaseUrl(): string {
  return registryBaseUrl;
}

// The Auth0 token may reach only the hosted registry origin until the scoped token lands.
export function registryOriginIsHosted(): boolean {
  if (!registryBaseUrl) return true;
  return new URL(registryBaseUrl).origin === globalThis.location?.origin;
}
