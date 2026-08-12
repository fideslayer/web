import { cast } from "../../type-assertions";
import {
  requiresReleaseDecisionNote,
  type ReviewDecision,
} from "./reportResult";
import { useTranslation } from "../../i18n";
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

export function ReportAnswers({
  defaultOpen = false,
  entries,
}: {
  defaultOpen?: boolean;
  entries: ReportAnswerEntry[];
}) {
  const { t } = useTranslation();
  if (entries.length === 0) return null;

  return (
    <details className="report-disclosure" open={defaultOpen}>
      <summary>
        {t("ui.report.reportAnswers")} · {String(entries.length)}
      </summary>
      <ul className="report-answer-list">
        {entries.map((entry) => (
          <li key={entry.key}>
            <div className="report-answer-headline">
              <strong>
                <HelpLabel help="This answer is one reviewer-facing conclusion from the Report template. It should be supported by Evidence below, not accepted blindly.">
                  {entry.label}
                </HelpLabel>
              </strong>
              <span>{entry.value}</span>
            </div>
            {entry.confidence ? <small>{entry.confidence}</small> : null}
            {entry.evidence.length > 0 && (
              <div
                className="report-answer-evidence"
                aria-label={t("ui.report.evidenceDetails")}
              >
                <HelpTooltip label={t("ui.report.evidenceDetails")}>
                  {t("ui.report.evidenceDetails")}
                </HelpTooltip>
                {entry.evidence.map((reference) =>
                  reference.url ? (
                    <a href={reference.url} key={reference.key}>
                      {reference.label}
                    </a>
                  ) : (
                    <span key={reference.key}>{reference.label}</span>
                  ),
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}

export function EvidenceBundleChecklist({
  items,
}: {
  items: ReadinessEntry[];
}) {
  const { t } = useTranslation();
  return (
    <div>
      <EvidenceGapCallout items={items} />
      <details className="report-disclosure evidence-details">
        <summary>
          {t("ui.report.evidenceDetails")} · {String(items.length)}
        </summary>
        <ul className="evidence-checklist">
          {items.map((item) => (
            <li className={item.status} key={item.key}>
              <strong>
                <HelpLabel help="Each Evidence item is proof the Report needs for review. Its status tells whether the reviewer can trust that part of the answer.">
                  {item.label}
                </HelpLabel>
              </strong>
              <span>
                {item.status} · {item.requirement}
              </span>
              {item.reason ? <small>{item.reason}</small> : null}
              {item.url ? (
                <a href={item.url}>{t("ui.report.openArtifact")}</a>
              ) : null}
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
  const { t } = useTranslation();
  if (decision)
    return (
      <p className="review-recorded">
        {t("ui.review.marked")}: {decision}
        {reviewNote ? ` — ${reviewNote}` : ""}
        {reviewedAt ? ` ${t("ui.review.at")} ${reviewedAt}` : ""}
      </p>
    );

  return (
    <div className="release-decision-panel">
      <h3>
        <HelpLabel help={t("ui.report.recordReview")}>
          {t("ui.report.recordReview")}
        </HelpLabel>
      </h3>
      {error ? <p className="error">{error}</p> : null}
      <textarea
        aria-label={t("ui.report.reviewNote")}
        placeholder={t("ui.report.requiredReviewNote")}
        value={note}
        rows={3}
        onChange={(event) => {
          setNote(event.target.value);
        }}
      />
      <div className="actions">
        {/* eslint-disable-next-line i18next/no-literal-string -- Internal decision discriminants, not displayed copy. */}
        {cast<ReviewDecision[]>(["pass", "block", "exception"]).map(
          (nextDecision) => (
            <button
              className={buttonClass(nextDecision)}
              disabled={
                requiresReleaseDecisionNote(nextDecision) &&
                note.trim().length === 0
              }
              key={nextDecision}
              onClick={() => {
                onDecide(nextDecision);
              }}
            >
              {buttonLabel(nextDecision, t)}
            </button>
          ),
        )}
      </div>
    </div>
  );
}

function buttonClass(decision: ReviewDecision) {
  return decision === "block" ? "danger" : decision;
}

function buttonLabel(
  decision: ReviewDecision,
  translate: (
    key:
      "ui.review.accept" | "ui.coverage.state.blocked" | "ui.review.exception",
  ) => string,
) {
  if (decision === "pass") return translate("ui.review.accept");
  if (decision === "block") return translate("ui.coverage.state.blocked");
  return translate("ui.review.exception");
}
