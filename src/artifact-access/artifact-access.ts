import { useEffect, useState } from "react";
import { trace } from "@opentelemetry/api";
import { getRegistryAccess } from "../registry/registry-access";
import { registryTraceId } from "../observability/trace-code";
import {
  ArtifactError,
  causeOfStatus,
  failureOf,
  logArtifactFailure,
  type ArtifactFailure,
} from "./artifact-failure";

export type { ArtifactCause, ArtifactFailure } from "./artifact-failure";
export {
  ArtifactError,
  causeOf,
  causeOfStatus,
  failureOf,
  logArtifactFailure,
} from "./artifact-failure";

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

// Only media, JSON and plain text, which browsers render inline, keep their type. Anything else (HTML, SVG) would run
// script in the app origin, so it becomes a download.
const INLINE_TYPES =
  /^(image\/(png|jpeg|gif|webp)|video\/(mp4|webm)|text\/plain|application\/json)$/;

export async function fetchArtifactObjectUrl(url: string): Promise<string> {
  if (!isRegistryArtifact(url)) return url;
  const { baseUrl, token } = await getRegistryAccess();
  const span = trace
    .getTracer("fideslayer-artifact-access")
    .startSpan("artifact.fetch");
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${url}`, {
      credentials: "omit",
      headers: { Authorization: `Bearer ${token}` },
    });
    span.setAttribute("http.response.status_code", response.status);
  } catch (error) {
    span.recordException(
      error instanceof Error ? error : new Error("fetch failed"),
    );
    throw error;
  } finally {
    span.end();
  }
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new ArtifactError(
      `Artifact unavailable: HTTP ${String(response.status)}`,
      causeOfStatus(response.status),
      registryTraceId(body),
    );
  }
  const contentType =
    (response.headers.get("Content-Type") ?? "").split(";")[0] ?? "";
  // A body that cannot be read is a broken file, not a lost connection.
  const blob = await response.blob().catch(() => {
    throw new ArtifactError("Artifact body did not read", "broken");
  });
  const typed = INLINE_TYPES.test(contentType)
    ? blob
    : new Blob([blob], { type: "application/octet-stream" });
  return URL.createObjectURL(typed);
}

// Blob URL for an inline artifact. `source` is null while loading and after a failure.
export function useArtifactLoad(url: string | null) {
  const [state, setState] = useState<{
    source: string | null;
    failed: ArtifactFailure | null;
  }>({ source: null, failed: null });
  useEffect(() => {
    setState({ source: null, failed: null });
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
        setState({ source: resolved, failed: null });
      })
      .catch((error: unknown) => {
        const failure = failureOf(error);
        logArtifactFailure(failure);
        if (!cancelled) setState({ source: null, failed: failure });
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url]);
  return state;
}

// Opens an artifact in a new tab. The tab opens inside the click, because browsers block a popup
// opened after an await. Its location is set once the blob is ready. Resolves to the failure, or null.
export function openArtifact(url: string): Promise<ArtifactFailure | null> {
  const tab = window.open("about:blank", "_blank");
  if (tab) tab.opener = null;
  return fetchArtifactObjectUrl(url).then(
    (resolved) => {
      if (tab) tab.location.href = resolved;
      if (resolved !== url) {
        // Give the new tab time to load the blob before it is released.
        setTimeout(() => URL.revokeObjectURL(resolved), 60_000);
      }
      return null;
    },
    (error: unknown) => {
      const failure = failureOf(error);
      logArtifactFailure(failure);
      tab?.close();
      return failure;
    },
  );
}
