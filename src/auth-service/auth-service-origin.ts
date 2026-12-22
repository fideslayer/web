// The browser gets this origin and sends bearer tokens to it. It must be https,
// except plain-http localhost in development.
export function publicAuthServiceOrigin(
  raw: string | undefined,
  nodeEnv: string | undefined = process.env.NODE_ENV,
): string {
  if (!raw) return "";
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return "";
  }
  const localDev =
    url.protocol === "http:" &&
    nodeEnv !== "production" &&
    ["localhost", "127.0.0.1"].includes(url.hostname);
  if (url.protocol !== "https:" && !localDev) return "";
  return url.origin;
}
