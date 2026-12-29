import { isRegistryArtifact } from "../../../../../../../../artifact-access/artifact-access";
import { ArtifactLink } from "../../../../../../../../components/ArtifactLink/ArtifactLink";
import { ArtifactMedia } from "../../../../../../../../components/ArtifactMedia/ArtifactMedia";
import type { ArtifactList } from "../../../../../../../../components/RunArtifacts/artifact-rows";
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

export type FlowEvidenceProps = {
  /** 1-based number of the evidence step, 0 when the flow has no steps. */
  stepNumber: number;
  failed: boolean;
  evidence: string[];
  /** Files and planned files of the flow. */
  artifacts?: ArtifactList;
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
  artifacts = { rows: [] },
}: FlowEvidenceProps) {
  const t = useFlowPageText();
  const step = String(stepNumber).padStart(2, "0");
  const media = evidence.find(isMedia);
  const video = media ? /\.(webm|mp4)(\?|#|$)/i.test(media) : false;
  // The list below already shows the files of the flow: do not show one twice.
  const files = new Set(artifacts.rows.map((row) => row.artifact?.url));
  const listed = files.has(media);
  const others = evidence.filter((item) => !files.has(item));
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
            <ArtifactMedia
              url={media}
              video={video}
              label={t(
                video ? "ui.flowPage.videoStep" : "ui.flowPage.screenshotStep",
                { step },
              )}
            />
          ) : (
            t("ui.flowPage.screenshotStep", { step })
          )}
        </div>
      ) : null}
      {others.length > 0 ? (
        <ul>
          {others.map((item) => (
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
      ) : evidence.length === 0 &&
        artifacts.rows.length === 0 &&
        !artifacts.pending &&
        !artifacts.failed ? (
        <p className="run-report-muted">{t("ui.flowPage.noEvidence")}</p>
      ) : null}
      <RunArtifacts {...artifacts} />
    </section>
  );
}
