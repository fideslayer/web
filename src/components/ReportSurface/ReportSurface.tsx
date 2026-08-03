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
          <h2>{reportHeadline(state)}</h2>
        </div>
        <ReportResultStateBadge state={state} />
      </div>
      <DecisionMetrics confidence={evidence.run.confidence} duration={timing.duration} reviewEvidence={reviewEvidence} runtimeStatus={evidence.run.status} />
      <details className="report-disclosure">
        <summary>Run context</summary>
        <dl className="report-context-grid">
          <dt>Change</dt>
          <dd>{context.change}</dd>
          <dt>Environment</dt>
          <dd>{context.environment}</dd>
          <dt>Goal</dt>
          <dd>{context.goal}</dd>
        </dl>
      </details>
      <details className="report-disclosure">
        <summary>Run timing</summary>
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
            <strong>Need another evidence pass?</strong>
            <p>Start a fresh manual run for the same flow and environment. Humans still own the release decision.</p>
            {retryError ? <p className="error">{retryError}</p> : null}
          </div>
          <button className="secondary" disabled={retrying} onClick={() => { onRetry?.(); }}>
            {retrying ? "Starting re-run…" : "Re-run manually"}
          </button>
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
