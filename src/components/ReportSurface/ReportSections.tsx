import { requiresReleaseDecisionNote, type ReviewDecision } from "./reportResult";
import type { ReportAnswerEntry } from "./reportAnswers";
import { EvidenceGapCallout } from "./EvidenceGapCallout";
import { HelpLabel, HelpTooltip } from "../HelpTooltip/HelpTooltip";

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
    <details className="report-disclosure" open={defaultOpen}>
      <summary><HelpLabel help="Report answers are the structured responses the agent produced for the questions configured before the Run. Review them with their linked Evidence before deciding.">Report answers</HelpLabel> · {String(entries.length)}</summary>
      <ul className="report-answer-list">
        {entries.map((entry) => (
          <li key={entry.key}>
            <div className="report-answer-headline">
              <strong><HelpLabel help="This answer is one reviewer-facing conclusion from the Report template. It should be supported by Evidence below, not accepted blindly.">{entry.label}</HelpLabel></strong>
              <span>{entry.value}</span>
            </div>
            {entry.confidence ? <small>{entry.confidence}</small> : null}
            {entry.evidence.length > 0 && (
              <div className="report-answer-evidence" aria-label={`Evidence for ${entry.label}`}>
                <HelpTooltip label={`Evidence for ${entry.label}`}>These links are the artifacts supporting this answer, such as screenshots, traces, timelines, or captured files.</HelpTooltip>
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
      <EvidenceGapCallout items={items} />
      <details className="report-disclosure evidence-details">
        <summary><HelpLabel help="Evidence details show whether required, conditional, and optional proof was captured. Missing required Evidence should block a clean validation recommendation.">Evidence details</HelpLabel> · {String(items.length)}</summary>
        <ul className="evidence-checklist">
          {items.map((item) => (
            <li className={item.status} key={item.key}>
              <strong><HelpLabel help="Each Evidence item is proof the Report needs for review. Its status tells whether the reviewer can trust that part of the answer.">{item.label}</HelpLabel></strong>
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
  if (decision) return <p className="review-recorded">Review recorded: {decision}{reviewNote ? ` — ${reviewNote}` : ""}{reviewedAt ? ` at ${reviewedAt}` : ""}</p>;

  return (
    <div className="release-decision-panel">
      <h3><HelpLabel help="Human review is the final decision step. FidesLayer recommends based on Report and Evidence, but a human records pass, block, or exception.">Record human review</HelpLabel></h3>
      {error ? <p className="error">{error}</p> : null}
      <textarea aria-label="Human review note" placeholder="Required for block or exception; optional for pass" value={note} rows={3} onChange={(event) => { setNote(event.target.value); }} />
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
  if (decision === "pass") return "Mark passed";
  if (decision === "block") return "Mark blocked";
  return "Exception";
}
