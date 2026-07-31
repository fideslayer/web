import type { ReactNode } from "react";
import type { Evidence, Flow } from "../../api";
import {
  deriveDogfoodResultState,
  deriveEvidenceReadiness,
  deriveRetryGuidance,
  dogfoodContext,
  dogfoodStatusCopy,
  type ReviewDecision,
} from "./dogfoodResult";
import { deriveReportAnswerEntries } from "./reportAnswers";
import { deriveRunTiming } from "./runTiming";
import { EvidenceBundleChecklist, ReleaseDecisionPanel, ReportAnswers } from "./DogfoodResultSections";
import "./dogfood-result.css";

interface DogfoodResultSurfaceProps {
  evidence: Evidence;
  flow: Flow | null;
  note: string;
  setNote: (note: string) => void;
  onDecide: (decision: ReviewDecision) => void;
  error: string | null;
}

export function DogfoodResultSurface({ evidence, flow, note, setNote, onDecide, error }: DogfoodResultSurfaceProps) {
  const state = deriveDogfoodResultState(evidence);
  const context = dogfoodContext(flow, evidence.run);
  const readiness = deriveEvidenceReadiness(evidence);
  const guidance = deriveRetryGuidance(evidence);
  const timing = deriveRunTiming(evidence.run);
  const reviewEvidence = readiness.filter((item) => item.requirement !== "optional");
  const readyReviewEvidence = reviewEvidence.filter((item) => item.status === "ready").length;

  return (
    <section className={`dogfood-result ${state}`}>
      <div className="decision-hero">
        <div>
          <p className="eyebrow">Human release decision</p>
          <h2>{decisionHeadline(state)}</h2>
        </div>
        <DogfoodResultStateBadge state={state} />
      </div>
      <div className="decision-metrics">
        <MetricCard label="Confidence" value={<ConfidenceValue confidence={evidence.run.confidence} />} />
        <MetricCard label="Required evidence" value={`${readyReviewEvidence}/${reviewEvidence.length}`} />
        <MetricCard label="Duration" value={timing.duration} />
        <MetricCard label="Runtime" value={runRuntimeLabel(evidence.run.status)} />
      </div>
      <details className="dogfood-disclosure">
        <summary>Run context</summary>
        <dl className="dogfood-context-grid">
          <dt>Change</dt>
          <dd>{context.change}</dd>
          <dt>Environment</dt>
          <dd>{context.environment}</dd>
          <dt>Goal</dt>
          <dd>{context.goal}</dd>
        </dl>
      </details>
      <details className="dogfood-disclosure">
        <summary>Run timing</summary>
        <dl className="dogfood-context-grid">
          <dt>Started</dt>
          <dd>{timing.started}</dd>
          <dt>Finished</dt>
          <dd>{timing.finished}</dd>
          <dt>Reviewed</dt>
          <dd>{timing.reviewed}</dd>
        </dl>
      </details>
      {guidance && <p className="retry-guidance">{guidance}</p>}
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

function DogfoodResultStateBadge({ state }: { state: ReturnType<typeof deriveDogfoodResultState> }) {
  return <span className={`dogfood-state ${state}`}>{dogfoodStatusCopy(state)}</span>;
}

function MetricCard({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="decision-metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function ConfidenceValue({ confidence }: { confidence: number | null }) {
  if (typeof confidence === "number") return <>{formatScore(confidence)}</>;

  return (
    <span className="confidence-loading" role="status" aria-label="Confidence loading">
      <span aria-hidden="true" />
    </span>
  );
}

function decisionHeadline(state: ReturnType<typeof deriveDogfoodResultState>) {
  if (state === "ready_for_decision" || state === "released_or_accepted") return "Go recommendation";
  if (state === "evidence_incomplete") return "Needs evidence before Go";
  if (state === "needs_investigation") return "Investigate before release";
  if (state === "blocked_release" || state === "blocked_before_report") return "No-Go until resolved";
  return "Review required";
}

function formatScore(score: number | null) {
  return typeof score === "number" ? `${Math.round(score * 100)}%` : "";
}

function runRuntimeLabel(status: Evidence["run"]["status"]) {
  if (status === "done") return "Done";
  if (status === "running" || status === "initializing") return "Running";
  return status;
}
