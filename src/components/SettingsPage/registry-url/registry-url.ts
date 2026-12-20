// Registry URL typed by an owner. Empty means the hosted registry (sent as null).
// Returns undefined when the input is not an https address (null is the hosted default).
export function parseRegistryUrl(input: string): string | null | undefined {
  const trimmed = input.trim();
  if (!trimmed) return null;
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return undefined;
  }
  // Credentials would be stored with the workspace and shown to every member, so they are refused.
  if (url.protocol !== "https:" || !url.host || url.username || url.password)
    return undefined;
  // The URL is the token audience: keep the origin and path only, so no query or fragment is stored.
  return url.origin + url.pathname.replace(/\/+$/, "");
}
