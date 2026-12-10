import { fill, useRunVerdictCopy } from "../RunVerdict/run-verdict-copy";
import "../RunVerdict/RunVerdict.css";

export type RunReportStep = {
  label: string;
  detail: string;
  state: "complete" | "active" | "pending" | "blocked";
};

export type RunVerdictReportProperties = {
  runId: string;
  /** Agent confidence from 0 to 1, or null when the agent did not report one. */
  confidence: number | null;
  durationLabel: string | null;
  /** Agent score from 0 to 1, or null when the agent did not report one. */
  agentScore: number | null;
  agentSummary: string | null;
  steps: RunReportStep[];
};

/** Run report for one Run: facts, progress steps and the agent summary. */
export function RunVerdictReport({
  runId,
  confidence,
  durationLabel,
  agentScore,
  agentSummary,
  steps,
}: RunVerdictReportProperties) {
  const copy = useRunVerdictCopy();

  return (
    <section
      className="run-verdict-component"
      aria-labelledby="run-report-title"
    >
      <div className="run-verdict-section-header">
        <span className="run-verdict-rule-thin" aria-hidden="true" />
        <span className="run-verdict-label" id="run-report-title">
          {fill(copy.runReport.title, { runId })}
        </span>
      </div>
      <div className="run-verdict-report-grid">
        <dl className="run-verdict-facts">
          {confidence !== null && (
            <div>
              <dt className="run-verdict-label run-verdict-muted">
                {copy.runReport.confidence}
              </dt>
              <dd className="run-verdict-figure-value">
                {Math.round(confidence * 100)}%
              </dd>
            </div>
          )}
          {durationLabel && (
            <div>
              <dt className="run-verdict-label run-verdict-muted">
                {copy.runReport.duration}
              </dt>
              <dd className="run-verdict-figure-value">{durationLabel}</dd>
            </div>
          )}
          {agentScore !== null && (
            <div>
              <dt className="run-verdict-label run-verdict-muted">
                {copy.runReport.agentScore}
              </dt>
              <dd className="run-verdict-figure-value">
                {agentScore.toFixed(2)}
              </dd>
            </div>
          )}
        </dl>
        <ol className="run-verdict-steps" aria-label={copy.runReport.steps}>
          {steps.map((step) => (
            <li
              className={`run-verdict-step-row run-verdict-step-${step.state}`}
              key={step.label}
            >
              <span className="run-verdict-label">{step.label}</span>
              <span className="run-verdict-body">{step.detail}</span>
            </li>
          ))}
        </ol>
      </div>
      {agentSummary && <p className="run-verdict-body">{agentSummary}</p>}
    </section>
  );
}
