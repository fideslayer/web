// Registry URL typed by an owner. Empty means the hosted registry (sent as null).
// Returns null when the input is not an https address.
export function parseRegistryUrl(input: string): string | null | undefined {
  const trimmed = input.trim();
  if (!trimmed) return null;
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return undefined;
  }
  if (url.protocol !== "https:" || !url.host) return undefined;
  return trimmed.replace(/\/+$/, "");
}
