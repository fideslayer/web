import type { Evidence, Flow } from "../../api";
import {
  deriveReportResultState,
  deriveEvidenceReadiness,
  deriveRetryGuidance,
  reportContext,
  reportStatusCopy,
  type ReviewDecision,
} from "./reportResult";
import { deriveReportAnswerEntries } from "./reportAnswers";
import { deriveRunTiming } from "./runTiming";
import { DecisionMetrics } from "./DecisionMetrics";
import { EvidenceBundleChecklist, ReleaseDecisionPanel, ReportAnswers } from "./ReportSections";
import { HelpLabel, HelpTooltip } from "../HelpTooltip/HelpTooltip";
import "./report-result.css";

interface ReportSurfaceProps {
  evidence: Evidence;
  flow: Flow | null;
  note: string;
  setNote: (note: string) => void;
  onDecide: (decision: ReviewDecision) => void;
  onRetry: (() => void) | null;
  retryError: string | null;
  retrying: boolean;
  error: string | null;
}

export function ReportSurface({ evidence, flow, note, setNote, onDecide, onRetry, retryError, retrying, error }: ReportSurfaceProps) {
  const state = deriveReportResultState(evidence);
  const context = reportContext(flow, evidence.run);
  const readiness = deriveEvidenceReadiness(evidence);
  const guidance = deriveRetryGuidance(evidence);
  const timing = deriveRunTiming(evidence.run);
  const reviewEvidence = readiness.filter((item) => item.requirement !== "optional");
  const canManualRetry = Boolean(onRetry && evidence.run.status !== "running" && evidence.run.status !== "initializing");

  return (
    <section className={`report-result ${state}`}>
      <div className="decision-hero">
        <div>
          <p className="eyebrow">Run report</p>
          <h2>
            <HelpLabel help="The Report is the run output a human reviews before deciding whether the change is safe. It summarizes answers, Evidence, blockers, and uncertainty; it does not ship automatically.">
              {reportHeadline(state)}
            </HelpLabel>
          </h2>
        </div>
        <ReportResultStateBadge state={state} />
      </div>
      <DecisionMetrics confidence={evidence.run.confidence} duration={timing.duration} reviewEvidence={reviewEvidence} runtimeStatus={evidence.run.status} />
      <details className="report-disclosure">
        <summary><HelpLabel help="Run context explains what change, Environment, and goal produced this Report so reviewers know exactly what was evaluated.">Run context</HelpLabel></summary>
        <dl className="report-context-grid">
          <dt><HelpLabel help="The change is the branch, PR, manual check, or release candidate metadata that explains why this Validation was run.">Change</HelpLabel></dt>
          <dd>{context.change}</dd>
          <dt><HelpLabel help="The Environment is the target site and startup context the agent inspected while collecting Evidence.">Environment</HelpLabel></dt>
          <dd>{context.environment}</dd>
          <dt><HelpLabel help="The goal is the user journey or risk the agent checked before producing Report answers and Evidence.">Goal</HelpLabel></dt>
          <dd>{context.goal}</dd>
        </dl>
      </details>
      <details className="report-disclosure">
        <summary><HelpLabel help="Run timing shows when the Validation started, finished, and was reviewed so reviewers can distinguish fresh Evidence from stale output.">Run timing</HelpLabel></summary>
        <dl className="report-context-grid">
          <dt>Started</dt>
          <dd>{timing.started}</dd>
          <dt>Finished</dt>
          <dd>{timing.finished}</dd>
          <dt>Reviewed</dt>
          <dd>{timing.reviewed}</dd>
        </dl>
      </details>
      {guidance && <p className="retry-guidance">{guidance}</p>}
      {canManualRetry ? (
        <div className="manual-run-actions" aria-label="Manual run actions">
          <div>
            <strong><HelpLabel help="A retry starts a new manual Run when Evidence is missing, stale, or inconclusive. The previous Report remains review history; humans still decide.">Need another evidence pass?</HelpLabel></strong>
            <p>Start a fresh manual run for the same flow and environment. Humans still own the validation decision.</p>
            {retryError ? <p className="error">{retryError}</p> : null}
          </div>
          <button className="secondary" disabled={retrying} onClick={() => { onRetry?.(); }}>
            {retrying ? "Starting re-run…" : "Re-run manually"}
          </button>
          <HelpTooltip label="Re-run manually">Start another evidence collection pass for the same Flow and Environment when the Report lacks enough proof for a decision.</HelpTooltip>
        </div>
      ) : null}
      <ReportAnswers entries={deriveReportAnswerEntries(evidence)} />
      <EvidenceBundleChecklist items={readiness} />
      <ReleaseDecisionPanel
        decision={evidence.run.review_decision}
        error={error}
        note={note}
        reviewedAt={evidence.run.reviewed_at ? timing.reviewed : null}
        reviewNote={evidence.run.review_note}
        setNote={setNote}
        onDecide={onDecide}
      />
    </section>
  );
}

function ReportResultStateBadge({ state }: { state: ReturnType<typeof deriveReportResultState> }) {
  return <span className={`report-state ${state}`}>{reportStatusCopy(state)}</span>;
}

function reportHeadline(state: ReturnType<typeof deriveReportResultState>) {
  if (state === "ready_for_decision" || state === "released_or_accepted") return "Evidence ready for review";
  if (state === "evidence_incomplete") return "Needs evidence";
  if (state === "needs_investigation") return "Investigate findings";
  if (state === "blocked_release" || state === "blocked_before_report") return "Blockers found";
  return "Report in progress";
}
