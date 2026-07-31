import { requiresReleaseDecisionNote, type ReviewDecision } from "./dogfoodResult";
import type { ReportAnswerEntry } from "./reportAnswers";
import { EvidenceGapCallout } from "./EvidenceGapCallout";
import { EvidenceProgress } from "./EvidenceProgress";

export interface ReadinessEntry {
  key: string;
  label: string;
  status: "ready" | "warning" | "blocked" | "missing";
  requirement: "required" | "conditional" | "optional";
  reason: string | null;
  url: string | null;
}

export function ReportAnswers({ defaultOpen = false, entries }: { defaultOpen?: boolean; entries: ReportAnswerEntry[] }) {
  if (entries.length === 0) return null;

  return (
    <details className="dogfood-disclosure" open={defaultOpen}>
      <summary>Report answers · {String(entries.length)}</summary>
      <ul className="report-answer-list">
        {entries.map((entry) => (
          <li key={entry.key}>
            <div className="report-answer-headline">
              <strong>{entry.label}</strong>
              <span>{entry.value}</span>
            </div>
            {entry.confidence ? <small>{entry.confidence}</small> : null}
            {entry.evidence.length > 0 && (
              <div className="report-answer-evidence" aria-label={`Evidence for ${entry.label}`}>
                {entry.evidence.map((reference) => (
                  reference.url ? <a href={reference.url} key={reference.key}>{reference.label}</a> : <span key={reference.key}>{reference.label}</span>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}

export function EvidenceBundleChecklist({ items }: { items: ReadinessEntry[] }) {
  return (
    <div>
      <EvidenceProgress items={items} />
      <EvidenceGapCallout items={items} />
      <details className="dogfood-disclosure evidence-details">
        <summary>Evidence details · {String(items.length)}</summary>
        <ul className="evidence-checklist">
          {items.map((item) => (
            <li className={item.status} key={item.key}>
              <strong>{item.label}</strong>
              <span>{item.status} · {item.requirement}</span>
              {item.reason ? <small>{item.reason}</small> : null}
              {item.url ? <a href={item.url}>Open artifact</a> : null}
            </li>
          ))}
        </ul>
      </details>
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
      {error ? <p className="error">{error}</p> : null}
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
