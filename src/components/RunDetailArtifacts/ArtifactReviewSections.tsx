import type { Evidence } from "../../api";
import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import {
  artifactHref,
  artifactKey,
  type ReviewArtifactCard,
} from "./artifactReviewCards";
import { artifactStatusLabel } from "./artifactStatusLabel";
import type { RuntimeArtifact } from "./RunDetailArtifacts";

export function ArtifactSummary({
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

export function ArtifactCards({ cards }: { cards: ReviewArtifactCard[] }) {
  if (cards.length === 0) return null;

  return (
    <ul className="artifact-review-grid">
      {cards.map((card) => (
        <li className={card.status} key={card.key}>
          <div>
            <strong>{card.label}</strong>
            <span>
              {card.requirement} · {card.status}
            </span>
            {card.reason ? <small>{card.reason}</small> : null}
          </div>
          {card.actions.length > 0 ? (
            <div className="artifact-actions">
              {card.actions.map((action) => (
                <a
                  href={action.href}
                  key={action.label}
                  rel="noreferrer"
                  target="_blank"
                >
                  {action.label}
                </a>
              ))}
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export function ScreenshotStrip({
  screenshots,
}: {
  screenshots: RuntimeArtifact[];
}) {
  if (screenshots.length === 0) return null;

  return (
    <div className="shots evidence-shots">
      {screenshots.map((artifact, index) => {
        const href = artifact.url ? artifactHref(artifact.url) : null;
        if (!href)
          return (
            <span key={artifactKey(artifact, index)}>{artifact.path}</span>
          );

        return (
          <a
            href={href}
            key={artifactKey(artifact, index)}
            rel="noreferrer"
            target="_blank"
          >
            <img alt={artifact.name} src={href} />
            <span>{artifact.name}</span>
          </a>
        );
      })}
    </div>
  );
}
