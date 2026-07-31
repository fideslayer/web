import { requiresReleaseDecisionNote, type ReviewDecision } from "./dogfoodResult";
import { EvidenceGapCallout } from "./EvidenceGapCallout";
import { EvidenceProgress } from "./EvidenceProgress";

export interface AnswerEntry {
  key: string;
  value: string;
}

export interface ReadinessEntry {
  key: string;
  label: string;
  status: "ready" | "warning" | "blocked" | "missing";
  reason: string | null;
  url: string | null;
}

export function ReportAnswers({ entries }: { entries: AnswerEntry[] }) {
  if (entries.length === 0) return <p className="muted">No structured Report answers were returned.</p>;

  return (
    <div>
      <h3>Report answers</h3>
      <ul className="report-answer-list">
        {entries.map((entry) => (
          <li key={entry.key}>
            <strong>{entry.key}</strong>
            <span>{entry.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function EvidenceBundleChecklist({ items }: { items: ReadinessEntry[] }) {
  return (
    <div>
      <EvidenceProgress items={items} />
      <EvidenceGapCallout items={items} />
      <ul className="evidence-checklist">
        {items.map((item) => (
          <li className={item.status} key={item.key}>
            <strong>{item.label}</strong>
            <span>{item.status}</span>
            {item.reason && <small>{item.reason}</small>}
            {item.url && <a href={item.url}>Open artifact</a>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ReleaseDecisionPanel({
  decision,
  error,
  note,
  reviewedAt,
  reviewNote,
  setNote,
  onDecide,
}: {
  decision: ReviewDecision | null;
  error: string | null;
  note: string;
  reviewedAt: string | null;
  reviewNote: string | null;
  setNote: (note: string) => void;
  onDecide: (decision: ReviewDecision) => void;
}) {
  if (decision) return <p className="review-recorded">Decision recorded: {decision}{reviewNote ? ` — ${reviewNote}` : ""}{reviewedAt ? ` at ${reviewedAt}` : ""}</p>;

  return (
    <div className="release-decision-panel">
      <h3>Record human decision</h3>
      {error && <p className="error">{error}</p>}
      <textarea placeholder="Required for block or exception; optional for pass" value={note} rows={3} onChange={(event) => { setNote(event.target.value); }} />
      <div className="actions">
        {(["pass", "block", "exception"] as ReviewDecision[]).map((nextDecision) => (
          <button className={buttonClass(nextDecision)} disabled={requiresReleaseDecisionNote(nextDecision) && note.trim().length === 0} key={nextDecision} onClick={() => { onDecide(nextDecision); }}>
            {buttonLabel(nextDecision)}
          </button>
        ))}
      </div>
    </div>
  );
}

function buttonClass(decision: ReviewDecision) {
  return decision === "block" ? "danger" : decision;
}

function buttonLabel(decision: ReviewDecision) {
  if (decision === "pass") return "Release / pass";
  if (decision === "block") return "Block release";
  return "Exception";
}
