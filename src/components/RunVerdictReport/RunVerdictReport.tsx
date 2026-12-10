import type { Run, RunStepResult } from "../../apiTypes";
import { fill, useRunVerdictCopy } from "../RunVerdict/run-verdict-copy";
import "../RunVerdict/RunVerdict.css";

export type RunReportStep = {
  label: string;
  detail: string;
  state: "complete" | "active" | "pending" | "blocked";
  /** Step duration as "m:ss", or null when the agent reported none. */
  durationLabel?: string | null;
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

const STEP_STATE: Record<RunStepResult["status"], RunReportStep["state"]> = {
  passed: "complete",
  failed: "blocked",
  skipped: "pending",
};

/** Formats a step duration as "m:ss". Null when the agent reported no duration. */
export function formatStepDuration(durationMs: number | null | undefined) {
  if (durationMs == null || !Number.isFinite(durationMs) || durationMs < 0)
    return null;
  const totalSeconds = Math.round(durationMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  return `${minutes}:${String(totalSeconds % 60).padStart(2, "0")}`;
}

/** Maps the verification steps a local agent reported onto report rows. */
export function reportStepRows(run: Pick<Run, "steps">): RunReportStep[] {
  return (run.steps ?? []).map((step) => ({
    label: step.key,
    detail: step.note ?? "",
    state: STEP_STATE[step.status] ?? "pending",
    durationLabel: formatStepDuration(step.duration_ms),
  }));
}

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
              {step.durationLabel && (
                <time
                  className="run-verdict-duration"
                  aria-label={`${copy.runReport.duration} ${step.durationLabel}`}
                >
                  {step.durationLabel}
                </time>
              )}
            </li>
          ))}
        </ol>
      </div>
      {agentSummary && <p className="run-verdict-body">{agentSummary}</p>}
    </section>
  );
}
