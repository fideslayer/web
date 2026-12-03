import type { ArtifactReference } from "../../apiTypes";
import type { RuntimeArtifact } from "./RunDetailArtifacts";
import type { useTranslation } from "../../i18n";

type Translator = ReturnType<typeof useTranslation>["t"];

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
  t,
}: {
  manifest: ArtifactReference[];
  missingPlaywrightTraceReason?: string | null;
  playwrightTrace: RuntimeArtifact | undefined;
  screenshots: RuntimeArtifact[];
  t: Translator;
}): ReviewArtifactCard[] {
  const traceReference =
    manifest.find((item) => item.kind === "playwright-trace") ?? null;
  const screenshotReference =
    manifest.find((item) => item.kind === "screenshot") ?? null;
  return [
    traceCard({
      missingPlaywrightTraceReason,
      playwrightTrace,
      t,
      traceReference,
    }),
    screenshotCard({ screenshotReference, screenshots, t }),
  ].filter((card): card is ReviewArtifactCard => card !== null);
}

function traceCard({
  missingPlaywrightTraceReason,
  playwrightTrace,
  t,
  traceReference,
}: {
  missingPlaywrightTraceReason?: string | null;
  playwrightTrace: RuntimeArtifact | undefined;
  t: Translator;
  traceReference: ArtifactReference | null;
}): ReviewArtifactCard | null {
  if (!playwrightTrace && !traceReference && !missingPlaywrightTraceReason)
    return null;

  return {
    actions: playwrightTrace?.url
      ? [
          {
            href: playwrightViewerHref(playwrightTrace.url),
            label: t("ui.artifacts.openTraceViewer"),
          },
          {
            href: artifactHref(playwrightTrace.url),
            label: t("ui.artifacts.downloadZip"),
          },
        ]
      : [],
    key: traceReference?.artifact_id ?? "playwright-trace",
    label: traceReference?.label ?? t("ui.artifacts.playwrightTrace"),
    reason: traceReference?.reason ?? missingPlaywrightTraceReason ?? null,
    requirement: traceReference?.requirement ?? "required",
    status: playwrightTrace ? "ready" : (traceReference?.status ?? "missing"),
  };
}

function screenshotCard({
  screenshotReference,
  screenshots,
  t,
}: {
  screenshotReference: ArtifactReference | null;
  screenshots: RuntimeArtifact[];
  t: Translator;
}): ReviewArtifactCard | null {
  if (screenshots.length === 0 && !screenshotReference) return null;

  return {
    actions: screenshots[0]?.url
      ? [
          {
            href: artifactHref(screenshots[0].url),
            label:
              screenshots.length > 1
                ? t("ui.artifacts.openFirstScreenshot")
                : t("ui.artifacts.openScreenshot"),
          },
        ]
      : [],
    key: screenshotReference?.artifact_id ?? "screenshots",
    label:
      screenshots.length > 1
        ? t("ui.artifacts.screenshots", { count: String(screenshots.length) })
        : (screenshotReference?.label ?? t("ui.artifacts.screenshot")),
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
