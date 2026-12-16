import { useEffect, useState } from "react";
import { getRegistryAccess } from "./registry-access";

// Recorded artifacts live on the workspace registry at /artifacts/{path}. The route needs the scoped
// token, and <img>, <video> and <a> cannot send headers. So artifacts load as blobs.
const ARTIFACT_PREFIX = "/artifacts/";

// Only recorded artifact paths reach the registry. Other URLs, such as external traces, pass through.
export function isRegistryArtifact(url: string): boolean {
  return url.startsWith(ARTIFACT_PREFIX);
}

export async function fetchArtifactObjectUrl(url: string): Promise<string> {
  if (!isRegistryArtifact(url)) return url;
  const { baseUrl, token } = await getRegistryAccess();
  const response = await fetch(`${baseUrl}${url}`, {
    credentials: "omit",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new Error(`Artifact unavailable: HTTP ${String(response.status)}`);
  }
  return URL.createObjectURL(await response.blob());
}

// Blob URL for an inline artifact. Returns null while loading or on failure.
export function useArtifactSource(url: string | null): string | null {
  const [source, setSource] = useState<string | null>(null);
  useEffect(() => {
    setSource(null);
    if (!url) return;
    let cancelled = false;
    let objectUrl: string | null = null;
    fetchArtifactObjectUrl(url)
      .then((resolved) => {
        if (cancelled) return;
        objectUrl = resolved === url ? null : resolved;
        setSource(resolved);
      })
      .catch(() => {
        if (!cancelled) setSource(null);
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url]);
  return source;
}

// Opens an artifact in a new tab. A blob URL cannot be a plain href, so the click fetches it first.
export function openArtifact(url: string): void {
  void fetchArtifactObjectUrl(url)
    .then((resolved) => {
      window.open(resolved, "_blank", "noopener,noreferrer");
      if (resolved !== url) {
        // Give the new tab time to load the blob before it is released.
        setTimeout(() => URL.revokeObjectURL(resolved), 60_000);
      }
    })
    .catch(() => undefined);
}
