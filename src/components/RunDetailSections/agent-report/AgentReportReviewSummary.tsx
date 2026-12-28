import type { ReportAnswerReviewSummary } from "../../ReportSurface/answers/reportAnswers";
import { useTranslation } from "../../../i18n";

export function AgentReportReviewSummary({
  summary,
}: {
  summary: ReportAnswerReviewSummary;
}) {
  const { t } = useTranslation();
  const missing = summary.total - summary.answered;

  return (
    <div
      className="agent-report-review-summary"
      aria-label={t("wf.setup.review")}
    >
      <strong>{t("wf.setup.ready")}</strong>
      <span>
        {summary.answered}/{summary.total} {t("wf.setup.summary")}
      </span>
      <span>
        {summary.evidenceBacked} {t("ui.report.evidenceDetails")}
      </span>
      <span>
        {summary.withConfidence} {t("ui.report.confidence")}
      </span>
      {missing > 0 ? (
        <small>
          {missing} {t("wf.setup.changeContext")}
        </small>
      ) : null}
    </div>
  );
}
