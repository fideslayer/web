import { useFlowPageText } from "../text/flow-page.translation";

/** Evidence strings become links only for web URLs, so no javascript: link reaches the page. */
function isWebUrl(value: string): boolean {
  return /^https?:\/\//.test(value);
}

function isImageUrl(value: string): boolean {
  return isWebUrl(value) && /\.(png|jpe?g|gif|webp)(\?|#|$)/i.test(value);
}

export type FlowEvidenceProps = {
  /** 1-based number of the evidence step, 0 when the flow has no steps. */
  stepNumber: number;
  failed: boolean;
  evidence: string[];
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
}: FlowEvidenceProps) {
  const t = useFlowPageText();
  const step = String(stepNumber).padStart(2, "0");
  const image = evidence.find(isImageUrl);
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
      {stepNumber > 0 ? (
        <div className="flow-page-shot">
          {image ? (
            <img src={image} alt={t("ui.flowPage.screenshotStep", { step })} />
          ) : (
            t("ui.flowPage.screenshotStep", { step })
          )}
        </div>
      ) : null}
      {evidence.length > 0 ? (
        <ul>
          {evidence.map((item) => (
            <li key={item}>
              {isWebUrl(item) ? (
                <a href={item} target="_blank" rel="noreferrer">
                  {item}
                  <span className="run-report-sr-only">
                    {` (${t("ui.flowPage.opensNewTab")})`}
                  </span>
                </a>
              ) : (
                <span>{item}</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="run-report-muted">{t("ui.flowPage.noEvidence")}</p>
      )}
    </section>
  );
}
