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
import { DecisionMetrics } from "./DecisionMetrics";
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

  return (
    <section className={`dogfood-result ${state}`}>
      <div className="decision-hero">
        <div>
          <p className="eyebrow">Human release decision</p>
          <h2>{decisionHeadline(state)}</h2>
        </div>
        <DogfoodResultStateBadge state={state} />
      </div>
      <DecisionMetrics confidence={evidence.run.confidence} duration={timing.duration} reviewEvidence={reviewEvidence} runtimeStatus={evidence.run.status} />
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

function decisionHeadline(state: ReturnType<typeof deriveDogfoodResultState>) {
  if (state === "ready_for_decision" || state === "released_or_accepted") return "Go recommendation";
  if (state === "evidence_incomplete") return "Needs evidence before Go";
  if (state === "needs_investigation") return "Investigate before release";
  if (state === "blocked_release" || state === "blocked_before_report") return "No-Go until resolved";
  return "Review required";
}
