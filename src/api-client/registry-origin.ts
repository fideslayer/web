// The audience becomes the registry origin that receives the token, so it must be an absolute http(s) URL.
export function registryOriginFromAudience(audience: string): string {
  let url: URL;
  try {
    url = new URL(audience);
  } catch {
    throw new Error("Registry access was issued for an invalid registry URL.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Registry access was issued for an invalid registry URL.");
  }
  return url.href.replace(/\/+$/, "");
}
