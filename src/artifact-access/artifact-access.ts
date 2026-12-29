import { useEffect, useState } from "react";
import { getRegistryAccess } from "../registry/registry-access";

// Recorded artifacts live on the workspace registry at /artifacts/{path}. The route needs the scoped
// token, and <img>, <video> and <a> cannot send headers. So artifacts load as blobs.
const ARTIFACT_PREFIX = "/artifacts/";

// Only recorded artifact paths reach the registry. Other URLs, such as external traces, pass through.
// The path is parsed the way fetch parses it, so backslashes, tabs and encoded dots cannot escape /artifacts/.
export function isRegistryArtifact(url: string): boolean {
  if (!url.startsWith(ARTIFACT_PREFIX)) return false;
  return new URL(url, "https://registry.invalid").pathname.startsWith(
    ARTIFACT_PREFIX,
  );
}

// Only media and plain text, which browsers render inline, keep their type. Anything else (HTML, SVG) would run
// script in the app origin, so it becomes a download.
const INLINE_TYPES =
  /^(image\/(png|jpeg|gif|webp)|video\/(mp4|webm)|text\/plain)$/;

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
  const contentType =
    (response.headers.get("Content-Type") ?? "").split(";")[0] ?? "";
  // The request log covers the request itself; only an unreadable body is logged here.
  const blob = await response.blob().catch((error: unknown) => {
    console.error("Artifact body unreadable");
    throw error;
  });
  const typed = INLINE_TYPES.test(contentType)
    ? blob
    : new Blob([blob], { type: "application/octet-stream" });
  return URL.createObjectURL(typed);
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
        objectUrl = resolved === url ? null : resolved;
        if (cancelled) {
          if (objectUrl) URL.revokeObjectURL(objectUrl);
          return;
        }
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

// Opens an artifact in a new tab. The tab opens inside the click, because browsers block a popup
// opened after an await. Its location is set once the blob is ready.
export function openArtifact(url: string): void {
  const tab = window.open("about:blank", "_blank");
  if (tab) tab.opener = null;
  fetchArtifactObjectUrl(url)
    .then((resolved) => {
      if (tab) tab.location.href = resolved;
      if (resolved !== url) {
        // Give the new tab time to load the blob before it is released.
        setTimeout(() => URL.revokeObjectURL(resolved), 60_000);
      }
    })
    .catch(() => {
      tab?.close();
    });
}
