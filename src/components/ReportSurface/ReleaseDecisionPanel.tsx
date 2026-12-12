// screenshot-policy: nonvisual-query-rewire
import { isOneOf } from "../../type-guards";
import { useTranslation } from "../../i18n";
import {
  requiresReleaseDecisionNote,
  type ReviewDecision,
} from "./reportResult";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { ActorName } from "../ActorName/ActorName";
import type { ActorVia } from "../ActorName/actorName";
import { MarkdownEditor } from "../MarkdownEditor/MarkdownEditor";

const DECISIONS = ["pass", "block", "exception"] as const;

interface ReleaseDecisionPanelProps {
  decision: ReviewDecision | null;
  error: string | null;
  note: string;
  reviewedAt: string | null;
  reviewNote: string | null;
  reviewer?: { name: string | null; via: ActorVia | null };
  setNote: (note: string) => void;
  onDecide: (decision: ReviewDecision) => void;
}

export function ReleaseDecisionPanel({
  decision,
  error,
  note,
  reviewedAt,
  reviewNote,
  reviewer,
  setNote,
  onDecide,
}: ReleaseDecisionPanelProps) {
  const { t } = useTranslation();
  if (decision)
    return (
      <p className="review-recorded">
        {t("ui.review.marked")}: {decisionLabel(decision, t)}
        {reviewNote ? ` — ${reviewNote}` : ""}
        {reviewedAt ? ` ${t("ui.review.at")} ${reviewedAt}` : ""}{" "}
        <ActorName name={reviewer?.name} via={reviewer?.via} />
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
      <MarkdownEditor
        ariaLabel={t("ui.report.reviewNote")}
        placeholder={t("ui.report.requiredReviewNote")}
        value={note}
        minRows={3}
        onChange={setNote}
      />
      <div className="actions">
        {DECISIONS.map((nextDecision) => {
          if (!isOneOf(nextDecision, DECISIONS)) return null;
          return (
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
          );
        })}
      </div>
    </div>
  );
}

function decisionLabel(
  decision: ReviewDecision,
  translate: (
    key:
      | "ui.review.decision.block"
      | "ui.review.decision.exception"
      | "ui.review.decision.pass",
  ) => string,
) {
  if (decision === "pass") return translate("ui.review.decision.pass");
  if (decision === "block") return translate("ui.review.decision.block");
  return translate("ui.review.decision.exception");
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
