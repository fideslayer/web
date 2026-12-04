import type { Evidence } from "../../api";
import { useTranslation } from "../../i18n";
import { pluralKey, reviewArtifactsReadyForms } from "../../i18n/plurals";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import {
  artifactHref,
  artifactKey,
  playwrightViewerHref,
  reviewArtifactCards,
} from "./artifactReviewCards";
import { ArtifactCards } from "./ArtifactReviewCards";
import { DebugManifest } from "./RunArtifactDebugFiles";
import { artifactStatusLabel } from "./artifactStatusLabel";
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
    t,
  });

  if (
    reviewCards.length === 0 &&
    otherArtifacts.length === 0 &&
    manifest.length === 0
  )
    return null;

  return (
    <section>
      <h2>
        <HelpLabel help={t("ui.run.help.reviewEvidence")}>
          {t("ui.run.reviewEvidence")}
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

function ArtifactSummary({
  artifactStatus,
  readyCount,
  total,
}: {
  artifactStatus: Evidence["artifact_status"];
  readyCount: number;
  total: number;
}) {
  const { locale, t } = useTranslation();
  return (
    <div className={`artifact-review-summary ${artifactStatus}`}>
      <strong>
        <HelpLabel help={t("ui.run.help.artifactStatus")}>
          {artifactStatusLabel(artifactStatus, t)}
        </HelpLabel>
      </strong>
      <span>
        {String(readyCount)}/{String(total)}{" "}
        {t(pluralKey(locale, total, reviewArtifactsReadyForms))}
      </span>
    </div>
  );
}

function ScreenshotStrip({ screenshots }: { screenshots: RuntimeArtifact[] }) {
  if (screenshots.length === 0) return null;

  return (
    <div className="shots evidence-shots">
      {screenshots.map((artifact, index) => (
        <ScreenshotLink
          artifact={artifact}
          index={index}
          key={artifactKey(artifact, index)}
        />
      ))}
    </div>
  );
}

function ScreenshotLink({
  artifact,
  index,
}: {
  artifact: RuntimeArtifact;
  index: number;
}) {
  const href = artifact.url ? artifactHref(artifact.url) : null;
  if (!href) return <span>{artifact.path}</span>;

  return (
    <a href={href} target="_blank" rel="noreferrer">
      <img src={href} alt={artifact.name} />
      <span>{artifact.name}</span>
    </a>
  );
}

export { isLangSmithTraceUrl } from "./traceUrls";
export { playwrightViewerHref };
