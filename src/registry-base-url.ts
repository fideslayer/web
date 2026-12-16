// Registry origin of the active workspace. Empty means the hosted registry (same-origin /api proxy).
// shortcut: the hosted proxy goes away with the static build; the token audience will replace "" then.
let registryBaseUrl = "";

export function setRegistryBaseUrl(url: string | null | undefined): void {
  registryBaseUrl = url ?? "";
}

export function getRegistryBaseUrl(): string {
  return registryBaseUrl;
}
