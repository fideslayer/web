import type { ArtifactReference } from "../../apiTypes";
import { isRegistryArtifact } from "../../artifact-access/artifact-access";
import type { RuntimeArtifact } from "./RunDetailArtifacts";

export interface ReviewArtifactCard {
  actions: { href: string; label: string }[];
  key: string;
  label: string;
  reason: string | null;
  requirement: ArtifactReference["requirement"];
  status: ArtifactReference["status"];
}

export function reviewArtifactCards({
  manifest,
  missingPlaywrightTraceReason,
  playwrightTrace,
  screenshots,
}: {
  manifest: ArtifactReference[];
  missingPlaywrightTraceReason?: string | null;
  playwrightTrace: RuntimeArtifact | undefined;
  screenshots: RuntimeArtifact[];
}): ReviewArtifactCard[] {
  const traceReference =
    manifest.find((item) => item.kind === "playwright-trace") ?? null;
  const screenshotReference =
    manifest.find((item) => item.kind === "screenshot") ?? null;
  return [
    traceCard({
      missingPlaywrightTraceReason,
      playwrightTrace,
      traceReference,
    }),
    screenshotCard({ screenshotReference, screenshots }),
  ].filter((card): card is ReviewArtifactCard => card !== null);
}

function traceCard({
  missingPlaywrightTraceReason,
  playwrightTrace,
  traceReference,
}: {
  missingPlaywrightTraceReason?: string | null;
  playwrightTrace: RuntimeArtifact | undefined;
  traceReference: ArtifactReference | null;
}): ReviewArtifactCard | null {
  if (!playwrightTrace && !traceReference && !missingPlaywrightTraceReason)
    return null;

  return {
    actions: playwrightTrace?.url
      ? [
          // The external trace viewer cannot send the registry token, so recorded traces skip it.
          ...(isRegistryArtifact(playwrightTrace.url)
            ? []
            : [
                {
                  href: playwrightViewerHref(playwrightTrace.url),
                  label: "Open trace viewer",
                },
              ]),
          { href: artifactHref(playwrightTrace.url), label: "Download zip" },
        ]
      : [],
    key: traceReference?.artifact_id ?? "playwright-trace",
    label: traceReference?.label ?? "Playwright trace",
    reason: traceReference?.reason ?? missingPlaywrightTraceReason ?? null,
    requirement: traceReference?.requirement ?? "required",
    status: playwrightTrace ? "ready" : (traceReference?.status ?? "missing"),
  };
}

function screenshotCard({
  screenshotReference,
  screenshots,
}: {
  screenshotReference: ArtifactReference | null;
  screenshots: RuntimeArtifact[];
}): ReviewArtifactCard | null {
  if (screenshots.length === 0 && !screenshotReference) return null;

  return {
    actions: screenshots[0]?.url
      ? [
          {
            href: artifactHref(screenshots[0].url),
            label:
              screenshots.length > 1
                ? "Open first screenshot"
                : "Open screenshot",
          },
        ]
      : [],
    key: screenshotReference?.artifact_id ?? "screenshots",
    label:
      screenshots.length > 1
        ? `Screenshots · ${String(screenshots.length)}`
        : (screenshotReference?.label ?? "Screenshot"),
    reason: screenshotReference?.reason ?? null,
    requirement: screenshotReference?.requirement ?? "required",
    status:
      screenshots.length > 0
        ? "ready"
        : (screenshotReference?.status ?? "missing"),
  };
}

export function artifactHref(url: string) {
  if (url.startsWith("http://") || url.startsWith("https://")) return url;

  return url.startsWith("/") ? url : `/${url}`;
}

export function artifactKey(artifact: RuntimeArtifact, index: number) {
  return (
    artifact.path ||
    artifact.url ||
    `${artifact.kind}:${artifact.name}:${String(index)}`
  );
}

export function playwrightViewerHref(url: string) {
  const href = artifactHref(url);
  const absoluteHref =
    typeof globalThis.window === "undefined"
      ? href
      : new URL(href, globalThis.window.location.origin).href;
  return `https://trace.playwright.dev/?trace=${encodeURIComponent(absoluteHref)}`;
}
