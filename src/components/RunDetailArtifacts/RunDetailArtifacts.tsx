import type { Evidence } from "../../api";
import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { DebugManifest } from "./ArtifactDebugManifest";
import {
  ArtifactCards,
  ArtifactSummary,
  ScreenshotStrip,
} from "./ArtifactReviewSections";
import {
  playwrightViewerHref,
  reviewArtifactCards,
} from "./artifactReviewCards";
import "./run-detail-artifacts.css";

export type RuntimeArtifact = Evidence["artifacts"][number];

export function RunArtifacts({
  artifacts,
  manifest,
  artifactStatus,
  missingPlaywrightTraceReason,
}: {
  artifacts: Evidence["artifacts"];
  manifest: Evidence["artifact_manifest"];
  artifactStatus: Evidence["artifact_status"];
  missingPlaywrightTraceReason?: string | null;
}) {
  const { t } = useTranslation();
  const playwrightTrace = artifacts.find(
    (artifact) => artifact.kind === "playwright-trace",
  );
  const screenshots = artifacts.filter(
    (artifact) => artifact.kind === "screenshot",
  );
  const otherArtifacts = artifacts.filter(
    (artifact) =>
      artifact.kind !== "playwright-trace" && artifact.kind !== "screenshot",
  );
  const reviewCards = reviewArtifactCards({
    manifest,
    missingPlaywrightTraceReason,
    playwrightTrace,
    screenshots,
  });

  if (
    reviewCards.length === 0 &&
    otherArtifacts.length === 0 &&
    manifest.length === 0
  ) {
    return null;
  }

  return (
    <section>
      <h2>
        <HelpLabel help={t("ui.report.evidenceDetails")}>
          {t("ui.report.evidenceDetails")}
        </HelpLabel>
      </h2>
      <ArtifactSummary
        artifactStatus={artifactStatus}
        readyCount={
          reviewCards.filter((card) => card.status === "ready").length
        }
        total={reviewCards.length}
      />
      <ArtifactCards cards={reviewCards} />
      <ScreenshotStrip screenshots={screenshots} />
      <DebugManifest artifacts={otherArtifacts} manifest={manifest} />
    </section>
  );
}

export { isLangSmithTraceUrl } from "./traceUrls";
export { playwrightViewerHref };
