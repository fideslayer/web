import {
  isRegistryArtifact,
  useArtifactSource,
} from "../../../../../../../../artifact-access/artifact-access";
import { ArtifactLink } from "../../../../../../../../components/ArtifactLink/ArtifactLink";
import type { ArtifactRow } from "../../../../../../../../components/RunArtifacts/artifact-rows";
import { RunArtifacts } from "../../../../../../../../components/RunArtifacts/RunArtifacts";
import { useFlowPageText } from "../text/flow-page.translation";

/** Evidence strings become links only for web URLs and recorded artifacts, so no javascript: link reaches the page. */
function isLink(value: string): boolean {
  return /^https?:\/\//.test(value) || isRegistryArtifact(value);
}

function isMedia(value: string): boolean {
  return (
    isLink(value) && /\.(png|jpe?g|gif|webp|webm|mp4)(\?|#|$)/i.test(value)
  );
}

function Shot({ url, label }: { url: string; label: string }) {
  const source = useArtifactSource(url) ?? undefined;
  return /\.(webm|mp4)(\?|#|$)/i.test(url) ? (
    <video aria-label={label} controls playsInline src={source} />
  ) : (
    <img alt={label} src={source} />
  );
}

export type FlowEvidenceProps = {
  /** 1-based number of the evidence step, 0 when the flow has no steps. */
  stepNumber: number;
  failed: boolean;
  evidence: string[];
  /** Files and planned files of the flow. */
  artifacts?: ArtifactRow[];
};

/**
 * The evidence of one step: a screenshot frame (the first image, else a labelled placeholder) and the evidence list.
 * @param props the step number, the verdict and the evidence strings
 * @returns the evidence section
 */
export function FlowEvidence({
  stepNumber,
  failed,
  evidence,
  artifacts = [],
}: FlowEvidenceProps) {
  const t = useFlowPageText();
  const step = String(stepNumber).padStart(2, "0");
  const media = evidence.find(isMedia);
  // The list below already shows the files of the flow: do not show one twice.
  const listed = artifacts.some((row) => row.artifact?.url === media);
  const label =
    stepNumber === 0
      ? t("ui.flowPage.evidenceLabel")
      : t(
          failed
            ? "ui.flowPage.evidenceFailedStep"
            : "ui.flowPage.evidenceLastStep",
          { step },
        );
  return (
    <section
      className="run-report-evidence flow-page-evidence"
      aria-labelledby="flow-page-evidence-title"
    >
      <h2 className="run-report-label" id="flow-page-evidence-title">
        {label}
      </h2>
      {stepNumber > 0 && !(media && listed) ? (
        <div className="flow-page-shot">
          {media ? (
            <Shot
              url={media}
              label={t("ui.flowPage.screenshotStep", { step })}
            />
          ) : (
            t("ui.flowPage.screenshotStep", { step })
          )}
        </div>
      ) : null}
      {evidence.length > 0 ? (
        <ul>
          {evidence.map((item) => (
            <li key={item}>
              {isLink(item) ? (
                <ArtifactLink url={item} target="_blank" rel="noreferrer">
                  {item}
                  <span className="run-report-sr-only">
                    {` (${t("ui.flowPage.opensNewTab")})`}
                  </span>
                </ArtifactLink>
              ) : (
                <span>{item}</span>
              )}
            </li>
          ))}
        </ul>
      ) : artifacts.length === 0 ? (
        <p className="run-report-muted">{t("ui.flowPage.noEvidence")}</p>
      ) : null}
      <RunArtifacts rows={artifacts} />
    </section>
  );
}
