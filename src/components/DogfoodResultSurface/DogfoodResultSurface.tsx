import type { Evidence, Flow } from "../../api";
import {
  deriveDogfoodResultState,
  deriveEvidenceReadiness,
  deriveRetryGuidance,
  dogfoodContext,
  dogfoodStatusCopy,
  summarizeDogfoodResult,
  type ReviewDecision,
} from "./dogfoodResult";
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

  return (
    <section className={`dogfood-result ${state}`}>
      <div className="dogfood-result-header">
        <div>
          <p className="eyebrow">Dogfood result</p>
          <h2>Can this product change release?</h2>
        </div>
        <DogfoodResultStateBadge state={state} />
      </div>
      <dl className="dogfood-context-grid">
        <dt>Change</dt>
        <dd>{context.change}</dd>
        <dt>Integrated environment</dt>
        <dd>{context.environment}</dd>
        <dt>Dogfood goal</dt>
        <dd>{context.goal}</dd>
        <dt>Report time</dt>
        <dd>{evidence.run.finished_at ?? "Report not finished"}</dd>
      </dl>
      <p className="dogfood-summary">{summarizeDogfoodResult(evidence)}</p>
      {guidance && <p className="retry-guidance">{guidance}</p>}
      <ReportAnswers entries={reportAnswerEntries(evidence.run.report_answers)} />
      <EvidenceBundleChecklist items={readiness} />
      <ReleaseDecisionPanel
        decision={evidence.run.review_decision}
        error={error}
        note={note}
        reviewedAt={evidence.run.reviewed_at}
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

function reportAnswerEntries(answers: unknown) {
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) return [];
  return Object.entries(answers).map(([key, value]) => ({ key, value: summarizeAnswerValue(value) }));
}

function summarizeAnswerValue(value: unknown): string {
  if (!value || typeof value !== "object" || Array.isArray(value)) return String(value);
  const data = value as { value?: unknown; confidence?: unknown; evidence_refs?: unknown };
  const parts = [`answer: ${String(data.value ?? "unknown")}`];
  if (typeof data.confidence === "number") parts.push(`confidence: ${data.confidence.toFixed(2)}`);
  if (Array.isArray(data.evidence_refs)) parts.push(`evidence: ${data.evidence_refs.join(", ")}`);
  return parts.join(" · ");
}
