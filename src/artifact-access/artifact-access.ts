import { useEffect, useState } from "react";
import { trace } from "@opentelemetry/api";
import { getRegistryAccess } from "../registry/registry-access";
import { newTraceCode, registryTraceId } from "../observability/trace-code";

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

export type ArtifactCause =
  "access" | "notFound" | "network" | "server" | "broken";

/** Why a file did not load, and the code that ties the screen to the log. */
export type ArtifactFailure = { reason: ArtifactCause; traceCode: string };

class ArtifactError extends Error {
  readonly failure: ArtifactFailure;
  constructor(message: string, failure: ArtifactFailure) {
    super(message);
    this.failure = failure;
  }
}

export function causeOfStatus(status: number): ArtifactCause {
  if (status === 401 || status === 403) return "access";
  if (status === 404) return "notFound";
  return "server";
}

/** The failure of a failed load. Any error that is not an ArtifactError means the bytes never arrived. */
export function failureOf(error: unknown): ArtifactFailure {
  return error instanceof ArtifactError
    ? error.failure
    : { reason: "network", traceCode: newTraceCode() };
}

// The log holds the cause and the trace code only. Never the token, a header or the response body.
export function logArtifactFailure(failure: ArtifactFailure): void {
  console.error("Artifact unavailable", failure);
}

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
      {
        reason: causeOfStatus(response.status),
        traceCode: registryTraceId(body) ?? newTraceCode(),
      },
    );
  }
  const contentType =
    (response.headers.get("Content-Type") ?? "").split(";")[0] ?? "";
  const blob = await response.blob();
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

export function useArtifactSource(url: string | null): string | null {
  return useArtifactLoad(url).source;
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
    .catch((error: unknown) => {
      logArtifactFailure(failureOf(error));
      tab?.close();
    });
}
