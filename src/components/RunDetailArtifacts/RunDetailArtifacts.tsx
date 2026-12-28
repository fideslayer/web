import type { Evidence } from "../../api";
import { useTranslation } from "../../i18n";
import { ArtifactLink } from "../ArtifactLink/ArtifactLink";
import { DebugManifest, ScreenshotStrip } from "./ArtifactFileLists";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import {
  playwrightViewerHref,
  reviewArtifactCards,
  type ReviewArtifactCard,
} from "./artifactReviewCards";
import { artifactStatusLabel } from "./artifactStatusLabel";
import "./styles/run-detail-artifacts.css";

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
  )
    return null;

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

function ArtifactSummary({
  artifactStatus,
  readyCount,
  total,
}: {
  artifactStatus: Evidence["artifact_status"];
  readyCount: number;
  total: number;
}) {
  const { t } = useTranslation();
  return (
    <div className={`artifact-review-summary ${artifactStatus}`}>
      <strong>
        <HelpLabel help={t("ui.report.requiredEvidence")}>
          {artifactStatusLabel(artifactStatus, t)}
        </HelpLabel>
      </strong>
      <span>
        {String(readyCount)}/{String(total)} {t("ui.report.requiredEvidence")}
      </span>
    </div>
  );
}

function ArtifactCards({ cards }: { cards: ReviewArtifactCard[] }) {
  if (cards.length === 0) return null;

  return (
    <ul className="artifact-review-grid">
      {cards.map((card) => (
        <li className={card.status} key={card.key}>
          <div>
            <strong>{card.label}</strong>
            <span>
              {card.requirement} ·{" "}
              <b className="artifact-verdict">{card.status}</b>
            </span>
            {card.reason ? <small>{card.reason}</small> : null}
          </div>
          {card.actions.length > 0 ? (
            <ArtifactActions actions={card.actions} />
          ) : null}
        </li>
      ))}
    </ul>
  );
}

function ArtifactActions({
  actions,
}: {
  actions: ReviewArtifactCard["actions"];
}) {
  return (
    <div className="artifact-actions">
      {actions.map((action) => (
        <ArtifactLink
          url={action.href}
          key={action.label}
          target="_blank"
          rel="noreferrer"
        >
          {action.label}
        </ArtifactLink>
      ))}
    </div>
  );
}

export { isLangSmithTraceUrl } from "./traceUrls";
export { playwrightViewerHref };
